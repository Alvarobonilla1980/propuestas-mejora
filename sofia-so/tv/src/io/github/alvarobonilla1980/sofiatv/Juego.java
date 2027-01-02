package io.github.alvarobonilla1980.sofiatv;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.*;
import android.speech.tts.TextToSpeech;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;

/**
 * «Saltos» y «Parejas», del Juego Sofía, con el mando. Van enteros dentro de la app (juego/prepara.py lo saca de pintar/), así que no usa internet.
 * La dirección no existe de verdad: todo lo que pide la página sale de assets/juego, y lo demás se rechaza.
 */
public class Juego extends Activity {
    static final String CASA = "https://appassets.androidplatform.net/juego/";
    WebView web; TextToSpeech voz; boolean vozLista;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        try { web = new WebView(this); } catch (RuntimeException e) { finish(); return; }
        web.setBackgroundColor(Color.rgb(154, 223, 138)); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "AppSofia");
        web.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation") @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return archivo(r.getUrl()); }
        });
        setContentView(web);
        voz = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() {   // solo por si falta alguna frase grabada
            public void onInit(final int r) { runOnUiThread(new Runnable() { public void run() {
                if (r == TextToSpeech.SUCCESS && voz != null) { vozLista = voz.setLanguage(new Locale("es", "ES")) >= 0; voz.setPitch(1.25f); }
            } }); }
        });
        web.loadUrl(pagina(getIntent()));
    }
    /** cual: vacío para el menú, o «saltos» o «parejas» para entrar directo. */
    static String pagina(Intent i) { String c = i == null ? null : i.getStringExtra("cual"); return CASA + "index.html" + (c != null && c.matches("[a-z]+") ? "#" + c : ""); }

    WebResourceResponse archivo(Uri u) {
        String d = u.toString().replaceAll("[?#].*$", "");
        if (!"https".equals(u.getScheme())) return null;      // data: y blob: son de la propia página
        if (d.startsWith(CASA)) {
            String n = d.substring(CASA.length()), t = n.endsWith(".html") ? "text/html" : n.endsWith(".js") ? "text/javascript" : n.endsWith(".mp3") ? "audio/mpeg" : n.endsWith(".webp") ? "image/webp" : "font/woff2";
            try { return new WebResourceResponse(t, t.startsWith("text") ? "utf-8" : null, getAssets().open("juego/" + n)); } catch (IOException e) { }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "No", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }

    /** Lo que el juego puede pedir. */
    class Puente {
        @JavascriptInterface public void di(final String t) { runOnUiThread(new Runnable() { public void run() { if (vozLista) voz.speak(t, TextToSpeech.QUEUE_FLUSH, null, "di"); } }); }
        @JavascriptInterface public void calla() { runOnUiThread(new Runnable() { public void run() { if (vozLista) voz.stop(); } }); }
        @JavascriptInterface public void sal() { runOnUiThread(new Runnable() { public void run() { finish(); } }); }
    }

    static String boton(int c) {
        switch (c) {
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: case KeyEvent.KEYCODE_BUTTON_A: case KeyEvent.KEYCODE_SPACE: return "ok";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "izq";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "der";
            case KeyEvent.KEYCODE_DPAD_UP: return "arr";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "aba";
            case KeyEvent.KEYCODE_BACK: case KeyEvent.KEYCODE_BUTTON_B: return "atras";
        }
        return null;
    }
    @Override public boolean dispatchKeyEvent(KeyEvent k) {
        String t = boton(k.getKeyCode()); if (t == null || web == null) return super.dispatchKeyEvent(k);
        if (k.getRepeatCount() > 0 && (t.equals("ok") || t.equals("atras"))) return true;
        final boolean baja = k.getAction() == KeyEvent.ACTION_DOWN;
        // Si la página no contesta (no ha cargado), Atrás sale igualmente
        if (t.equals("atras") && baja) web.evaluateJavascript("window.mando?(mando('atras',true),true):false", new ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); } });
        else web.evaluateJavascript("window.mando&&mando('" + t + "'," + baja + ")", null);
        return true;
    }
    @Override protected void onPause() { if (web != null) { web.evaluateJavascript("try{calla();mando('ok',false)}catch(e){}", null); web.onPause(); } if (vozLista) voz.stop(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onDestroy() { if (voz != null) { voz.shutdown(); voz = null; vozLista = false; } if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}
