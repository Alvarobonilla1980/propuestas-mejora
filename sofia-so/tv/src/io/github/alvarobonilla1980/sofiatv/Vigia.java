package io.github.alvarobonilla1980.sofiatv;

import android.app.*;
import android.content.*;
import android.os.*;
import android.provider.Settings;

/**
 * Abre SOFIA al encender la tele. Solo existe si se ha pedido en Opciones.
 * Casi todas las teles no se apagan del todo, solo la pantalla: por eso hace falta alguien despierto que lo vea.
 * Va en su propio proceso (:vigia), sin navegador, para gastar poca memoria. Android solo deja abrir una app
 * sin tocar nada si tiene el permiso «Mostrar sobre otras apps».
 */
public class Vigia extends Service {
    static final String ABRE = "abre"; static final int QUITADO = 0, PUESTO = 1, FALTA = 2, IMPOSIBLE = 3;
    final Handler reloj = new Handler(Looper.getMainLooper()); BroadcastReceiver pantalla;

    static SharedPreferences caja(Context c) { return c.getSharedPreferences("vigia", MODE_PRIVATE); }
    static boolean puede(Context c) { return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c); }
    static int como(Context c) { return !caja(c).getBoolean("si", false) ? QUITADO : puede(c) ? PUESTO : FALTA; }
    @SuppressWarnings("ApplySharedPref") static void guarda(Context c, boolean si) { caja(c).edit().putBoolean("si", si).commit(); }

    /** Lo pone en marcha si está pedido y permitido. */
    static void arranca(Context c, boolean abre) {
        if (como(c) != PUESTO) return;
        Intent i = new Intent(c, Vigia.class).putExtra(ABRE, abre);
        try {   // estas llamadas son de Android 8 y aquí se compila con el 6: por eso van por su nombre
            if (Build.VERSION.SDK_INT >= 26) Context.class.getMethod("startForegroundService", Intent.class).invoke(c, i); else c.startService(i);
        } catch (Exception e) { }
    }
    static void para(Context c) { c.stopService(new Intent(c, Vigia.class)); }

    @Override public IBinder onBind(Intent i) { return null; }
    @Override public void onCreate() {
        super.onCreate(); startForeground(1, aviso());
        pantalla = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) { if (Intent.ACTION_SCREEN_ON.equals(i.getAction())) abre(700, 2500); else reloj.removeCallbacksAndMessages(null); }
        };
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_ON); f.addAction(Intent.ACTION_SCREEN_OFF); registerReceiver(pantalla, f);
    }
    @Override public int onStartCommand(Intent i, int f, int id) { if (i != null && i.getBooleanExtra(ABRE, false)) abre(1500, 6000); return START_STICKY; }
    @Override public void onDestroy() { reloj.removeCallbacksAndMessages(null); if (pantalla != null) unregisterReceiver(pantalla); super.onDestroy(); }

    /** Dos veces: la pantalla de inicio de la tele a veces sale después y la taparía. Si SOFIA ya está delante, la segunda no hace nada. */
    void abre(int... esperas) {
        reloj.removeCallbacksAndMessages(null);
        for (int e : esperas) reloj.postDelayed(new Runnable() { public void run() {
            try { startActivity(new Intent(Vigia.this, Principal.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (RuntimeException x) { }
        } }, e);
    }
    @SuppressWarnings("deprecation") Notification aviso() {
        Notification.Builder b = new Notification.Builder(this);
        if (Build.VERSION.SDK_INT >= 26) try {   // canal de avisos, sin ruido
            Class<?> k = Class.forName("android.app.NotificationChannel"); Object canal = k.getConstructor(String.class, CharSequence.class, int.class).newInstance("vigia", "Abrir al encender", 1);
            NotificationManager.class.getMethod("createNotificationChannel", k).invoke(getSystemService(NOTIFICATION_SERVICE), canal);
            b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(this, "vigia");
        } catch (Exception e) { }
        return b.setSmallIcon(getApplicationInfo().icon).setContentTitle("SOFIA se abrirá al encender la tele").setPriority(Notification.PRIORITY_MIN).build();
    }

    /** Al arrancar la tele del todo, o después de actualizar SOFIA (entonces no la abre). */
    public static class Encendido extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            String a = i == null ? null : i.getAction();
            if (Intent.ACTION_BOOT_COMPLETED.equals(a)) arranca(c, true); else if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) arranca(c, false);
        }
    }
}
