package io.github.alvarobonilla1980.sofiatv;

import android.app.*;
import android.content.*;
import android.media.AudioManager;
import android.os.*;
import android.provider.Settings;
import android.view.KeyEvent;

/**
 * Abre SOFIA al encender la tele y recibe los recados del iPhone (Recados.java). Solo existe si se ha pedido una de las dos cosas en Opciones.
 * Casi todas las teles no se apagan del todo, solo la pantalla: por eso hace falta alguien despierto que lo vea.
 * Va en su propio proceso (:vigia), sin navegador, para gastar poca memoria. Android solo deja abrir una app
 * sin tocar nada si tiene el permiso «Mostrar sobre otras apps».
 */
public class Vigia extends Service {
    static final String ABRE = "abre"; static final int QUITADO = 0, PUESTO = 1, FALTA = 2, IMPOSIBLE = 3;
    final Handler reloj = new Handler(Looper.getMainLooper()), cartero = new Handler(Looper.getMainLooper());   // cada uno con lo suyo: encenderse la pantalla no debe borrar un recado
    BroadcastReceiver pantalla; Recados recados; boolean alEncender;

    static SharedPreferences caja(Context c) { return c.getSharedPreferences("vigia", MODE_PRIVATE); }
    static boolean puede(Context c) { return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c); }
    static int como(Context c) { return !caja(c).getBoolean("si", false) ? QUITADO : puede(c) ? PUESTO : FALTA; }
    @SuppressWarnings("ApplySharedPref") static void guarda(Context c, boolean si) { caja(c).edit().putBoolean("si", si).commit(); }

    static boolean siri(Context c) { return caja(c).getBoolean("siri", false); }
    @SuppressWarnings("ApplySharedPref") static void guardaSiri(Context c, boolean si) { SharedPreferences.Editor e = caja(c).edit().putBoolean("siri", si); if (caja(c).getString("clave", "").isEmpty()) e.putString("clave", Recados.claveNueva()); e.commit(); }
    static String clave(Context c) { return caja(c).getString("clave", ""); }

    /** Lo pone en marcha si está pedido y permitido. Los ajustes van en el aviso: el otro proceso no ve al momento lo que se guarda en este. */
    static void arranca(Context c, boolean abre) {
        boolean si = como(c) == PUESTO, siri = siri(c); if (!si && !siri) { para(c); return; }
        Intent i = new Intent(c, Vigia.class).putExtra(ABRE, abre && si).putExtra("si", si).putExtra("siri", siri).putExtra("clave", clave(c));
        try {   // estas llamadas son de Android 8 y aquí se compila con el 6: por eso van por su nombre
            if (Build.VERSION.SDK_INT >= 26) Context.class.getMethod("startForegroundService", Intent.class).invoke(c, i); else c.startService(i);
        } catch (Exception e) { }
    }
    static void para(Context c) { c.stopService(new Intent(c, Vigia.class)); }

    @Override public IBinder onBind(Intent i) { return null; }
    @Override public void onCreate() {
        super.onCreate(); startForeground(1, aviso());
        pantalla = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) { if (Intent.ACTION_SCREEN_ON.equals(i.getAction())) { if (alEncender) abre(700, 2500); } else reloj.removeCallbacksAndMessages(null); }
        };
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_ON); f.addAction(Intent.ACTION_SCREEN_OFF); registerReceiver(pantalla, f);
    }
    @Override public int onStartCommand(Intent i, int f, int id) {
        alEncender = i == null ? como(this) == PUESTO : i.getBooleanExtra("si", false); ponRecados(i == null ? siri(this) : i.getBooleanExtra("siri", false), i == null ? clave(this) : i.getStringExtra("clave"));
        if (i != null && i.getBooleanExtra(ABRE, false)) abre(1500, 6000); return START_STICKY;
    }
    @Override public void onDestroy() { ponRecados(false, ""); cartero.removeCallbacksAndMessages(null); reloj.removeCallbacksAndMessages(null); if (pantalla != null) unregisterReceiver(pantalla); super.onDestroy(); }

    /** Dos veces: la pantalla de inicio de la tele a veces sale después y la taparía. Si SOFIA ya está delante, la segunda no hace nada. */
    void abre(int... esperas) {
        reloj.removeCallbacksAndMessages(null);
        for (int e : esperas) reloj.postDelayed(new Runnable() { public void run() {
            try { startActivity(new Intent(Vigia.this, Principal.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (RuntimeException x) { }
        } }, e);
    }
    // ---------- Recados del iPhone ----------
    void ponRecados(boolean si, String clave) {
        if (si && recados != null && recados.clave.equals(clave)) return; if (recados != null) { recados.para(); recados = null; }
        if (!si || clave == null || clave.length() < 10) return;
        recados = new Recados(clave, pagina(), new Recados.Oyente() { public String llega(String t) { return recado(t); } }); recados.arranca(Recados.PUERTO);
    }
    String pagina() {
        try (java.io.InputStream i = getAssets().open("iphone/pagina.html")) { java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); byte[] b = new byte[4096]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); return o.toString("UTF-8"); }
        catch (java.io.IOException e) { return "SOFÍA"; }
    }
    /** ¿Está SOFIA (o sus juegos) en la pantalla? */
    boolean delante() {
        java.util.List<ActivityManager.RunningAppProcessInfo> l = ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getRunningAppProcesses(); if (l != null) for (ActivityManager.RunningAppProcessInfo p : l) if (p.processName.equals(getPackageName()) && p.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND) return true;
        return false;
    }
    /** Con otra app delante, el volumen y la pausa se hacen sin quitarla. Lo demás lo hace SOFIA, que se pone delante. */
    @SuppressWarnings("deprecation") String recado(String t) {
        PowerManager e = (PowerManager) getSystemService(POWER_SERVICE); boolean dormida = !e.isInteractive();
        if (dormida) try { e.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "sofia:recado").acquire(4000); } catch (RuntimeException x) { }
        if (!dormida && !delante()) { int q = Recados.alVuelo(t); if (q != Recados.NADA) return alVuelo(q); if (!puede(this)) return "Abre SOFÍA en la tele, o dale el permiso en Opciones, Siri."; }
        final Intent i = new Intent(this, Principal.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK).putExtra("recado", t).putExtra("clave", recados == null ? "" : recados.clave);
        cartero.postDelayed(new Runnable() { public void run() { reloj.removeCallbacksAndMessages(null); try { startActivity(i); } catch (RuntimeException x) { } } }, dormida ? 1500 : 0);   // si se iba a abrir por encenderse la pantalla, ya la abre esto
        return "Vale, se lo digo a SOFÍA.";
    }
    String alVuelo(int q) {
        AudioManager a = (AudioManager) getSystemService(AUDIO_SERVICE); int s = AudioManager.STREAM_MUSIC;
        if (q == Recados.PAUSA || q == Recados.SIGUE) { int k = q == Recados.PAUSA ? KeyEvent.KEYCODE_MEDIA_PAUSE : KeyEvent.KEYCODE_MEDIA_PLAY; a.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, k)); a.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, k)); return "Hecho."; }
        if (a.isVolumeFixed()) return "La tele no me deja cambiar el volumen.";
        try { int m = a.getStreamMaxVolume(s), v = a.getStreamVolume(s), p = Math.max(1, m / 10); a.setStreamVolume(s, q == Recados.MUDO ? 0 : Math.max(0, Math.min(m, q == Recados.SUBE ? v + p : v - p)), AudioManager.FLAG_SHOW_UI); return "Hecho."; } catch (RuntimeException e) { return "La tele no me deja cambiar el volumen."; }
    }
    @SuppressWarnings("deprecation") Notification aviso() {
        Notification.Builder b = new Notification.Builder(this);
        if (Build.VERSION.SDK_INT >= 26) try {   // canal de avisos, sin ruido
            Class<?> k = Class.forName("android.app.NotificationChannel"); Object canal = k.getConstructor(String.class, CharSequence.class, int.class).newInstance("vigia", "SOFÍA pendiente", 1);
            NotificationManager.class.getMethod("createNotificationChannel", k).invoke(getSystemService(NOTIFICATION_SERVICE), canal);
            b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(this, "vigia");
        } catch (Exception e) { }
        return b.setSmallIcon(getApplicationInfo().icon).setContentTitle("SOFÍA está pendiente").setPriority(Notification.PRIORITY_MIN).build();
    }

    /** Al arrancar la tele del todo, o después de actualizar SOFIA (entonces no la abre). */
    public static class Encendido extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            String a = i == null ? null : i.getAction();
            if (Intent.ACTION_BOOT_COMPLETED.equals(a)) arranca(c, true); else if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) arranca(c, false);
        }
    }
}
