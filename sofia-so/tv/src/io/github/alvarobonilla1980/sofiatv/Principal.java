package io.github.alvarobonilla1980.sofiatv;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.speech.*;
import android.speech.tts.*;
import android.text.InputType;
import android.view.*;
import android.view.inputmethod.EditorInfo;
import android.webkit.*;
import android.widget.*;
import java.util.*;
import org.json.*;

/**
 * SOFIA para la tele. La cara y lo que entiende están en app/ (HTML y JavaScript);
 * aquí va lo que solo puede hacer Android: escuchar, hablar, abrir apps y cambiar el volumen.
 *
 * Tres formas de escuchar, porque cada tele es un mundo:
 *   1 el servicio de voz normal · 2 el primer servicio de voz que haya instalado · 3 la ventana de voz de Google
 */
public class Principal extends Activity {
    static final int PERMISO = 1, VENTANA = 2;
    static final String YT = "com.google.android.youtube.tv";
    WebView web; Nina nina; TextToSpeech voz; boolean vozLista; String pendiente; int pendienteId, esperaPermiso;
    SpeechRecognizer oido; int formaOido, turno; boolean usado; volatile String apps; volatile ArrayList<String> nombres = new ArrayList<>(); AlertDialog hoja;
    final Handler reloj = new Handler(Looper.getMainLooper());

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        try { web = new WebView(this); }
        catch (RuntimeException e) {   // hay teles sin navegador interno
            TextView t = new TextView(this); t.setTextSize(28); t.setGravity(Gravity.CENTER); t.setTextColor(Color.WHITE);
            t.setText("Esta tele no tiene el navegador interno de Android.\nActualiza «Android System WebView» en Play Store y vuelve a abrir SOFÍA."); setContentView(t); return;
        }
        web.setBackgroundColor(Color.rgb(27, 17, 64)); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setTextZoom(100); s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Puente(), "AppSofia");
        web.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation") @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
            @Override public void onPageFinished(WebView v, String u) { cargada = true; daRecado(); }
        });
        setContentView(web);
        voz = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() {
            public void onInit(final int r) { runOnUiThread(new Runnable() { public void run() { preparaVoz(r); } }); }
        });
        nina = new Nina(getApplicationContext(), new Nina.Oyente() {
            public void va(final int letra, final int id) { runOnUiThread(new Runnable() { public void run() { manda("va", letra, "id", id); } }); }
            public void fin(final int id) { runOnUiThread(new Runnable() { public void run() { manda("fin", id); } }); }
            public void fallo(final int id, final String t) { runOnUiThread(new Runnable() { public void run() { hablaTele(t, id); } }); }
            public void estrena() { runOnUiThread(new Runnable() { public void run() { manda("estrena", true); } }); }
        });
        nina.arranca(); nina.prepara(new String[] { "Para entenderte necesito internet, y ahora no tengo. Mira el wifi de la tele.", "No te he oído. Pulsa OK y habla cerca del mando.", "Ahora no tengo internet, o el servicio no contesta. Prueba en un rato.", "¡Uy! No te he entendido. Dímelo de otra forma.", "¡Hasta luego!" });
        if (b == null) mira(getIntent()); web.loadUrl("file:///android_asset/app/index.html");
    }

    // ---------- Recados del iPhone (vienen de Vigia) ----------
    boolean cargada, vista; String recado;
    /** Esta pantalla la puede abrir cualquier app: sin la clave, el recado no cuenta. */
    void mira(Intent i) { String t = i == null ? null : i.getStringExtra("recado"), k = Vigia.clave(this); if (t != null && Vigia.siri(this) && !k.isEmpty() && k.equals(i.getStringExtra("clave"))) recado = t; if (i != null) i.removeExtra("recado"); }
    void daRecado() { if (recado == null || !cargada || !vista) return; String t = recado; recado = null; if (hoja != null) hoja.dismiss(); usado = false; dejaOido(true); callaVoz(); manda("recado", t); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); mira(i); }
    @Override protected void onResume() { super.onResume(); vista = true; daRecado(); }
    @Override protected void onPause() { vista = false; super.onPause(); }

    // ---------- Hablar con la página ----------
    void manda(Object... d) {
        if (web == null) return;
        JSONObject o = new JSONObject();
        try { for (int i = 0; i < d.length; i += 2) o.put((String) d[i], d[i + 1]); } catch (JSONException e) { return; }
        web.evaluateJavascript("window.llega&&llega(" + o.toString().replace("\u2028", " ").replace("\u2029", " ") + ")", null);
    }

    // ---------- Voz ----------
    void preparaVoz(int r) {
        if (voz == null) return;
        if (r == TextToSpeech.SUCCESS) {
            int q = voz.setLanguage(new Locale("es", "ES"));
            if (q < 0) q = voz.setLanguage(new Locale("es"));
            vozLista = q >= 0;
            voz.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                public void onStart(String id) { }
                public void onDone(String id) { fin(id); }
                public void onError(String id) { fin(id); }
                /** Android 8 o más: por qué letra va la voz. Sin @Override, porque se compila con el 6. */
                public void onRangeStart(final String id, int a, final int b, int f) { runOnUiThread(new Runnable() { public void run() { manda("va", b, "id", Integer.parseInt(id)); } }); }
                void fin(final String id) { runOnUiThread(new Runnable() { public void run() { manda("fin", Integer.parseInt(id)); } }); }
            });
        }
        if (pendiente != null) { String t = pendiente; pendiente = null; habla(t, pendienteId); }
        manda("voz", vozLista);
    }
    void callaVoz() { pendiente = null; if (nina != null) nina.calla(); if (vozLista) voz.stop(); }
    /** Habla la voz de niña; si todavía no está o la tele no puede con ella, la de la tele. */
    void habla(String t, int id) { callaVoz(); if (nina != null && nina.habla()) { manda("va", 0, "id", id); nina.di(t, id); } else hablaTele(t, id); }
    void hablaTele(String t, int id) {
        if (vozLista && voz.speak(t, TextToSpeech.QUEUE_FLUSH, null, "" + id) == TextToSpeech.SUCCESS) return;
        pendiente = t; pendienteId = id;      // si aún no ha arrancado, lo dirá al arrancar; la página no se queda esperando
    }

    // ---------- Oído ----------
    List<ResolveInfo> servicios() { return getPackageManager().queryIntentServices(new Intent(RecognitionService.SERVICE_INTERFACE), 0); }
    Intent pedido() {
        return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-ES").putExtra("android.speech.extra.LANGUAGE_PREFERENCE", "es-ES").putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5).putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName())
            .putStringArrayListExtra("android.speech.extra.BIASING_STRINGS", nombres);   // palabras que es fácil que salgan (Android 13 o más; si no lo conoce, no pasa nada)
    }
    void noOye(int forma, int cod) { manda("error", cod, "forma", forma); }

    /** El micrófono se guarda para la próxima vez: volver a crearlo tarda. Solo se tira si falla o al salir. */
    void dejaOido(boolean corta) { turno++; reloj.removeCallbacksAndMessages(null); if (oido != null && corta) try { oido.cancel(); } catch (RuntimeException e) { } }
    void sueltaOido() {
        turno++; reloj.removeCallbacksAndMessages(null);
        if (oido != null) { try { oido.cancel(); oido.destroy(); } catch (RuntimeException e) { } oido = null; }
    }

    /** Códigos de error: los de Android (1 a 9 y más), 50 no existe esa forma, 51 sin permiso, 52 no arranca, 53 cerrada sin hablar. */
    void escucha(final int forma) {
        if (oido != null && (forma != formaOido || !usado)) sueltaOido(); else dejaOido(false); callaVoz();
        if (forma == 3) {
            try { startActivityForResult(pedido().putExtra(RecognizerIntent.EXTRA_PROMPT, "Dime, te escucho"), VENTANA); }
            catch (RuntimeException e) { noOye(3, 50); }
            return;
        }
        List<ResolveInfo> s = servicios();
        if (forma == 1 ? !SpeechRecognizer.isRecognitionAvailable(this) : s.isEmpty()) { noOye(forma, 50); return; }
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            esperaPermiso = forma; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, PERMISO); return;
        }
        final int mio = turno;
        try {
            final boolean viejo = oido != null; usado = false;
            if (!viejo) oido = forma == 1 ? SpeechRecognizer.createSpeechRecognizer(this)
                : SpeechRecognizer.createSpeechRecognizer(this, new ComponentName(s.get(0).serviceInfo.packageName, s.get(0).serviceInfo.name));
            formaOido = forma;
            oido.setRecognitionListener(new RecognitionListener() {
                boolean vale() { return mio == turno; } boolean listo; String medio; long ultimo = -999;
                public void onReadyForSpeech(Bundle p) { if (vale()) { listo = true; arranco(); manda("listo", forma); } }
                public void onBeginningOfSpeech() { if (vale()) arranco(); }
                public void onRmsChanged(float db) { long t = SystemClock.uptimeMillis(); if (vale() && t - ultimo > 110) { ultimo = t; manda("nivel", (double) Math.max(0, Math.min(1, (db + 2) / 12))); } }
                public void onBufferReceived(byte[] x) { }
                public void onEndOfSpeech() { if (vale()) manda("pensando", true); }
                public void onEvent(int t, Bundle p) { }
                public void onPartialResults(Bundle p) { String t = primero(p); if (vale() && t != null && !t.equals(medio)) { medio = t; manda("parcial", t); } }
                public void onResults(Bundle p) { if (!vale()) return; ArrayList<String> l = todos(p); usado = true; dejaOido(false); if (l.isEmpty() && medio != null) l.add(medio); if (l.isEmpty()) noOye(forma, 7); else oyo(l, forma); }
                public void onError(int cod) { 
                    if (!vale()) return; sueltaOido();
                    if (viejo && !listo && cod != 6 && cod != 7) { escucha(forma); return; }        // el guardado ya no valía: otro nuevo
                    if (medio != null && (cod == 6 || cod == 7)) { ArrayList<String> l = new ArrayList<>(); l.add(medio); oyo(l, forma); return; }   // se había oído algo: se aprovecha
                    noOye(forma, cod);
                }
            });
            oido.startListening(pedido().putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true));
            reloj.postDelayed(new Runnable() { public void run() { if (mio == turno) { sueltaOido(); noOye(forma, 52); } } }, 6000);
        } catch (RuntimeException e) { sueltaOido(); noOye(forma, 52); }
    }
    /** Ya escucha: ahora el límite es largo, por si el servicio se queda colgado. */
    void arranco() {
        final int mio = turno; reloj.removeCallbacksAndMessages(null);
        reloj.postDelayed(new Runnable() { public void run() { if (mio == turno) { sueltaOido(); manda("error", 6, "forma", 0); } } }, 25000);
    }
    void oyo(List<String> l, int forma) { manda("oido", l.get(0), "mas", new JSONArray(l.subList(1, l.size())), "forma", forma); }
    /** Todas las versiones de lo que ha podido oír, la mejor primero. */
    static ArrayList<String> limpias(List<String> l) { ArrayList<String> r = new ArrayList<>(); if (l != null) for (String x : l) if (x != null && !x.trim().isEmpty() && !r.contains(x.trim())) r.add(x.trim()); return r; }
    static ArrayList<String> todos(Bundle p) { return limpias(p == null ? null : p.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)); }
    static String primero(Bundle p) {
        ArrayList<String> l = p == null ? null : p.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return l == null || l.isEmpty() || l.get(0) == null || l.get(0).trim().isEmpty() ? null : l.get(0).trim();
    }
    @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) {
        if (c != PERMISO) return;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) escucha(esperaPermiso); else noOye(esperaPermiso, 51);
    }
    @Override protected void onActivityResult(int c, int r, Intent d) {
        if (c != VENTANA) return;
        ArrayList<String> l = limpias(d == null ? null : d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS));
        if (r == RESULT_OK && !l.isEmpty()) oyo(l, 3); else noOye(3, 53);
    }

    // ---------- Apps ----------
    boolean lanza(Intent i) { try { startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (RuntimeException e) { return false; } }
    /** Preguntar los nombres de las apps es lento: se hace aparte al abrir, y se guardan. */
    String leeApps() {
        JSONArray a = new JSONArray(); PackageManager m = getPackageManager(); ArrayList<String> n = new ArrayList<>(Arrays.asList("Sofía", "abre", "pon", "sube el volumen", "baja el volumen", "Juego Sofía", "Saltos", "Parejas", "apunta", "avísame"));
        for (ResolveInfo r : m.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER), 0))
            if (!r.activityInfo.packageName.equals(getPackageName())) try { String x = r.loadLabel(m).toString(); a.put(new JSONObject().put("n", x).put("p", r.activityInfo.packageName)); if (n.size() < 60) n.add(x); } catch (JSONException e) { }
        nombres = n; return apps = a.toString();
    }
    boolean abreApp(String p) { Intent i = getPackageManager().getLeanbackLaunchIntentForPackage(p); return i != null && lanza(i); }

    /** Para escribir en vez de hablar: con el teclado de la tele o con el del móvil (app Google TV). */
    void pideTexto() {
        sueltaOido(); callaVoz(); if (hoja != null) hoja.dismiss();
        final EditText e = new EditText(this); e.setSingleLine(); e.setTextSize(24); e.setHint("Por ejemplo: pon música de Estopa");
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES); e.setImeOptions(EditorInfo.IME_ACTION_DONE);
        final Runnable vale = new Runnable() { public void run() { String t = e.getText().toString().trim(); hoja.dismiss(); if (!t.isEmpty()) manda("oido", t, "forma", 0); } };
        e.setOnEditorActionListener(new TextView.OnEditorActionListener() {
            public boolean onEditorAction(TextView v, int a, KeyEvent k) { if (k != null && k.getAction() != KeyEvent.ACTION_DOWN) return true; vale.run(); return true; }
        });
        hoja = new AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert).setTitle("Escribe a SOFÍA").setView(e)
            .setPositiveButton("Vale", new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int w) { vale.run(); } }).setNegativeButton("Cancelar", null).create();
        hoja.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE); hoja.show(); e.requestFocus();
    }

    /** Lo que la página puede pedirle a la tele. */
    class Puente {
        void ui(Runnable r) { runOnUiThread(r); }
        @JavascriptInterface public void escucha(final int forma) { ui(new Runnable() { public void run() { Principal.this.escucha(forma); } }); }
        @JavascriptInterface public void noEscuches() { ui(new Runnable() { public void run() { usado = false; dejaOido(true); } }); }
        @JavascriptInterface public void di(final String t, final int id) { ui(new Runnable() { public void run() { habla(t, id); } }); }
        @JavascriptInterface public void calla() { ui(new Runnable() { public void run() { callaVoz(); } }); }
        /** La voz de niña. n: -1 mirar, 0 la de la tele, 1 la de niña. */
        @JavascriptInterface public String nina(int n) { if (n >= 0) nina.elige(n == 1); return nina.como(); }
        @JavascriptInterface public void escribe() { ui(new Runnable() { public void run() { pideTexto(); } }); }
        @JavascriptInterface public void sal() { ui(new Runnable() { public void run() { finish(); } }); }
        @JavascriptInterface public String apps() {
            String a = apps; return a != null ? a : leeApps();
        }
        @JavascriptInterface public boolean abre(String p) { return abreApp(p); }
        @JavascriptInterface public boolean youtube(String q) {
            return lanza(new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.youtube.com/results?search_query=" + Uri.encode(q))).setPackage(YT))
                || lanza(new Intent(Intent.ACTION_SEARCH).setPackage(YT).putExtra("query", q)) || abreApp(YT);
        }
        @JavascriptInterface public boolean tele() { return lanza(new Intent(Intent.ACTION_VIEW, android.media.tv.TvContract.Channels.CONTENT_URI)); }
        @JavascriptInterface public boolean juego(String cual) { return lanza(new Intent(Principal.this, Juego.class).putExtra("cual", cual)); }
        /** Con un aviso puesto, la pantalla no se duerme. */
        @JavascriptInterface public void despierta(final boolean si) { ui(new Runnable() { public void run() { int k = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON; if (si) getWindow().addFlags(k); else getWindow().clearFlags(k); } }); }
        /** Abrirse al encender la tele. n: -1 mirar, 0 quitar, 1 poner. Devuelve Vigia.QUITADO, PUESTO, FALTA (y abre el permiso) o IMPOSIBLE. */
        @JavascriptInterface public int arranque(int n) {
            Context c = getApplicationContext(); if (n < 0) return Vigia.como(c);
            Vigia.guarda(c, n == 1); if (n == 0) { Vigia.arranca(c, false); return Vigia.QUITADO; }
            if (Vigia.puede(c)) { Vigia.arranca(c, false); return Vigia.PUESTO; }
            if (pidePermiso()) return Vigia.FALTA;
            Vigia.guarda(c, false); return Vigia.IMPOSIBLE;
        }
        boolean pidePermiso() {
            String k = "android.settings.action.MANAGE_OVERLAY_PERMISSION";
            return lanza(new Intent(k, Uri.parse("package:" + getPackageName()))) || lanza(new Intent(k));
        }
        /** Recados del iPhone. n: -1 mirar, 0 quitar, 1 poner, 2 pedir el permiso. url: la dirección con la clave, o "" sin red. */
        @JavascriptInterface public String siri(int n) {
            Context c = getApplicationContext(); if (n == 0 || n == 1) { Vigia.guardaSiri(c, n == 1); Vigia.arranca(c, false); } if (n == 2) pidePermiso();
            String ip = Recados.ip(); boolean si = Vigia.siri(c);
            try { return new JSONObject().put("si", si).put("permiso", Vigia.puede(c)).put("url", si && !ip.isEmpty() ? "http://" + ip + ":" + Recados.PUERTO + "/" + Vigia.clave(c) : "").toString(); } catch (JSONException e) { return "{}"; }
        }
        @JavascriptInterface public boolean ajustes() { return lanza(new Intent(Settings.ACTION_SETTINGS)); }
        /** n: nuevo volumen de 0 a 100, o -1 para solo mirar. Devuelve cómo queda, o -1 si la tele no deja cambiarlo. */
        @JavascriptInterface public int volumen(int n) {
            AudioManager a = (AudioManager) getSystemService(AUDIO_SERVICE); int s = AudioManager.STREAM_MUSIC, max = a.getStreamMaxVolume(s);
            if (a.isVolumeFixed() || max <= 0) return -1;
            try { if (n >= 0) a.setStreamVolume(s, Math.round(Math.min(100, n) * max / 100f), AudioManager.FLAG_SHOW_UI); } catch (RuntimeException e) { return -1; }
            return Math.round(a.getStreamVolume(s) * 100f / max);
        }
        /** Para la pantalla de prueba. Ningún número de serie ni cuenta. */
        @JavascriptInterface public String datos() {
            JSONObject o = new JSONObject(); PackageManager m = getPackageManager();
            ActivityManager.MemoryInfo i = new ActivityManager.MemoryInfo(); ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(i);
            JSONArray s = new JSONArray(); for (ResolveInfo r : servicios()) s.put(r.serviceInfo.packageName);
            ComponentName v = pedido().resolveActivity(m);
            try {
                o.put("version", m.getPackageInfo(getPackageName(), 0).versionName).put("modelo", Build.MANUFACTURER + " " + Build.MODEL).put("android", Build.VERSION.RELEASE).put("ram", i.totalMem / 1048576)
                    .put("chip", Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "").put("servicios", s).put("ventana", v == null ? "" : v.getPackageName())
                    .put("normal", SpeechRecognizer.isRecognitionAvailable(Principal.this))
                    .put("permiso", Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED)
                    .put("voz", vozLista).put("motor", voz == null ? "" : "" + voz.getDefaultEngine()).put("micro", m.hasSystemFeature(PackageManager.FEATURE_MICROPHONE));
            } catch (JSONException | PackageManager.NameNotFoundException e) { }
            return o.toString();
        }
    }

    // ---------- Mando ----------
    @Override public boolean dispatchKeyEvent(KeyEvent k) {
        String t = null;
        switch (k.getKeyCode()) {
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: case KeyEvent.KEYCODE_BUTTON_A: t = "ok"; break;
            case KeyEvent.KEYCODE_DPAD_LEFT: t = "izq"; break;
            case KeyEvent.KEYCODE_DPAD_RIGHT: t = "der"; break;
            case KeyEvent.KEYCODE_DPAD_UP: t = "arr"; break;
            case KeyEvent.KEYCODE_DPAD_DOWN: t = "aba"; break;
        }
        if (t == null || web == null) return super.dispatchKeyEvent(k);
        if (k.getAction() == KeyEvent.ACTION_DOWN && (k.getRepeatCount() == 0 || !t.equals("ok"))) manda("tecla", t);
        return true;
    }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("window.atras?atras():false", new ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); } });
    }
    @Override protected void onStop() { super.onStop(); sueltaOido(); callaVoz(); manda("fuera", true); }
    @Override protected void onStart() { super.onStart(); manda("fuera", false); Vigia.arranca(getApplicationContext(), false);
        new Thread() { @Override public void run() { try { leeApps(); } catch (RuntimeException e) { } } }.start();
    }
    @Override protected void onDestroy() {
        sueltaOido(); if (hoja != null) hoja.dismiss(); if (nina != null) nina.cierra(); if (voz != null) { voz.shutdown(); voz = null; vozLista = false; } if (web != null) { web.destroy(); web = null; } super.onDestroy();
    }
}
