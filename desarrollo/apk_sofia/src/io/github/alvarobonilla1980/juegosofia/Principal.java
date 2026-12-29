package io.github.alvarobonilla1980.juegosofia;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.net.http.SslError;
import android.os.*;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;

/**
 * Abre el juego de la web (así se pone al día solo). Sin internet, la primera vez usa la copia que va dentro;
 * después, la que guarda el propio juego. Solo deja abrir el juego, ninguna otra página.
 */
public class Principal extends Activity {
    static final String CASA = "https://alvarobonilla1980.github.io/propuestas-mejora/pintar/";
    WebView web; TextToSpeech voz; boolean vozLista; String pendiente; volatile boolean copia;

    static boolean esDelJuego(String u) { return u != null && u.startsWith(CASA); }

    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this); web.setBackgroundColor(Color.rgb(20, 179, 196)); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false); web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return true; } });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setDatabaseEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setSupportZoom(false);
        web.addJavascriptInterface(new Puente(), "AppSofia");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !esDelJuego(u); }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return copia ? deLaCopia(r.getUrl()) : null; }
            // En Android 6 o más solo se llama así cuando falla la página entera, no una imagen suelta.
            @Override public void onReceivedError(WebView v, int cod, String txt, String u) { usaCopia(); }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse q) { if (r.isForMainFrame()) usaCopia(); }
            @Override public void onReceivedSslError(WebView v, SslErrorHandler h, SslError e) { h.cancel(); usaCopia(); }
        });
        setContentView(web); entera();
        voz = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() {
            public void onInit(final int r) { runOnUiThread(new Runnable() { public void run() { preparaVoz(r); } }); }
        });
        web.loadUrl(CASA);
    }

    void usaCopia() {
        if (copia) return; copia = true;
        web.post(new Runnable() { public void run() { web.loadUrl(CASA); } });
    }
    WebResourceResponse deLaCopia(Uri u) {
        if (!esDelJuego(u.toString())) return null;
        String n = u.toString().substring(CASA.length()).replaceAll("[?#].*$", ""); if (n.isEmpty()) n = "index.html";
        String t = n.endsWith(".html") ? "text/html" : n.endsWith(".js") ? "text/javascript" : n.endsWith(".png") ? "image/png" : n.endsWith(".woff2") ? "font/woff2" : "application/json";
        try { return new WebResourceResponse(t, t.startsWith("text") ? "utf-8" : null, getAssets().open("juego/" + n)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "No", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0])); }
    }

    void preparaVoz(int r) {
        if (r != TextToSpeech.SUCCESS || voz == null) return;
        int q = voz.setLanguage(new Locale("es", "ES"));
        if (q == TextToSpeech.LANG_MISSING_DATA || q == TextToSpeech.LANG_NOT_SUPPORTED) voz.setLanguage(new Locale("es"));
        voz.setPitch(1.25f); voz.setSpeechRate(.95f); vozLista = true;
        if (pendiente != null) { habla(pendiente); pendiente = null; }
    }
    void habla(String t) { if (vozLista) voz.speak(t, TextToSpeech.QUEUE_FLUSH, null, "di"); else pendiente = t; }

    /** Lo que el juego puede pedirle a Android: hablar, callar y enviar un dibujo. */
    class Puente {
        @JavascriptInterface public void di(final String t) { runOnUiThread(new Runnable() { public void run() { habla(t); } }); }
        @JavascriptInterface public void calla() { runOnUiThread(new Runnable() { public void run() { pendiente = null; if (vozLista) voz.stop(); } }); }
        @JavascriptInterface public boolean envia(String base64) {
            try { FileOutputStream f = new FileOutputStream(Fotos.archivo(Principal.this)); try { f.write(Base64.decode(base64, Base64.DEFAULT)); } finally { f.close(); } }
            catch (Exception e) { return false; }
            runOnUiThread(new Runnable() { public void run() {
                Uri u = Fotos.uri(Principal.this);
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", u));
                try { startActivity(Intent.createChooser(i, "Enviar el dibujo")); } catch (ActivityNotFoundException e) { }
            } });
            return true;
        }
    }

    @SuppressWarnings("deprecation") void entera() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) entera(); }
    @Override protected void onPause() { web.evaluateJavascript("try{pararMusica()}catch(e){}", null); if (vozLista) voz.stop(); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); entera(); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    @Override protected void onDestroy() { if (voz != null) { voz.shutdown(); voz = null; vozLista = false; } web.destroy(); super.onDestroy(); }
}
