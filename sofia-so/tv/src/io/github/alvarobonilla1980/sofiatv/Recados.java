package io.github.alvarobonilla1980.sofiatv;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;
import org.json.*;

/**
 * Lo que llega del iPhone (un atajo de Siri) por el wifi de casa, sin pasar por internet. Lo pone en marcha Vigia, y solo si se pide.
 *   GET  /<clave>  la página con los pasos, que se abre con el QR de la tele
 *   POST /<clave>  {"texto": "pon la tele"}  (también vale un formulario o el texto solo)
 * Sin la clave no contesta nada útil, y solo atiende a aparatos de la red de casa.
 */
class Recados {
    interface Oyente { /** Devuelve lo que se le contesta al iPhone. */ String llega(String texto); }
    static final int PUERTO = 8127, CABECERA = 8192, CUERPO = 4096, LARGO = 300;
    final String clave, pagina; final Oyente o; volatile ServerSocket s; volatile boolean vivo = true;
    final ThreadPoolExecutor manos = new ThreadPoolExecutor(3, 3, 1, TimeUnit.SECONDS, new ArrayBlockingQueue<Runnable>(8));

    Recados(String clave, String pagina, Oyente o) { this.clave = clave; this.pagina = pagina; this.o = o; }

    static String claveNueva() { String l = "abcdefghjkmnpqrstuvwxyz23456789"; SecureRandom r = new SecureRandom(); StringBuilder b = new StringBuilder(); for (int i = 0; i < 10; i++) b.append(l.charAt(r.nextInt(l.length()))); return b.toString(); }

    /** La dirección de la tele en el wifi (o por cable), o "" si no hay red. */
    static String ip() {
        String mejor = "";
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback() || n.isPointToPoint()) continue; boolean buena = n.getName().startsWith("wlan") || n.getName().startsWith("eth");
                for (InetAddress a : Collections.list(n.getInetAddresses())) if (a instanceof Inet4Address && a.isSiteLocalAddress() && (buena || mejor.isEmpty())) mejor = a.getHostAddress();
            }
        } catch (Exception e) { }
        return mejor;
    }

    void arranca(final int puerto) {
        Thread t = new Thread("recados") { @Override public void run() {
            while (vivo) {
                try (ServerSocket x = new ServerSocket()) {
                    x.setReuseAddress(true); x.bind(new InetSocketAddress(puerto)); s = x; if (!vivo) return;
                    while (vivo) {
                        final Socket c = x.accept();
                        try { manos.execute(new Runnable() { public void run() { atiende(c); } }); } catch (RejectedExecutionException e) { c.close(); }
                    }
                } catch (IOException e) { }
                if (vivo) try { Thread.sleep(3000); } catch (InterruptedException e) { return; }   // el puerto ocupado o la red caída: otra vez
            }
        } };
        t.setDaemon(true); t.start();
    }
    void para() { vivo = false; ServerSocket x = s; if (x != null) try { x.close(); } catch (IOException e) { } manos.shutdownNow(); }

    void atiende(Socket c) {
        try (Socket k = c) {
            InetAddress de = k.getInetAddress(); if (!de.isSiteLocalAddress() && !de.isLoopbackAddress() && !de.isLinkLocalAddress()) return;
            k.setSoTimeout(4000); long fin = System.nanoTime() + 8000000000L; InputStream i = k.getInputStream();
            ByteArrayOutputStream b = new ByteArrayOutputStream(); int q = 0;   // hasta la línea en blanco
            while (q < 4) { int x = i.read(); if (x < 0 || b.size() > CABECERA || System.nanoTime() > fin) return; b.write(x); q = x == (q % 2 == 0 ? '\r' : '\n') ? q + 1 : x == '\r' ? 1 : 0; }
            String[] l = b.toString("ISO-8859-1").split("\r\n"), p = l[0].split(" "); if (p.length < 2) return;
            int largo = 0; String tipo = ""; for (String x : l) { String y = x.toLowerCase(Locale.ROOT); if (y.startsWith("content-length:")) try { largo = Integer.parseInt(y.substring(15).trim()); } catch (NumberFormatException e) { return; } if (y.startsWith("content-type:")) tipo = x.substring(13).trim(); }
            if (!igual(p[1], "/" + clave)) { Thread.sleep(300); di(k, "404 Not Found", "text/plain", "No."); return; }
            if (p[0].equals("GET")) { di(k, "200 OK", "text/html", pagina); return; }
            if (!p[0].equals("POST")) { di(k, "405 Method Not Allowed", "text/plain", "No."); return; }
            if (largo < 0 || largo > CUERPO) { di(k, "413 Payload Too Large", "text/plain", "Es demasiado largo."); return; }
            byte[] d = new byte[largo]; int n = 0; while (n < largo) { int x = i.read(d, n, largo - n); if (x < 0 || System.nanoTime() > fin) return; n += x; }
            String t = texto(new String(d, StandardCharsets.UTF_8), tipo);
            if (t.isEmpty()) di(k, "400 Bad Request", "text/plain", "No me ha llegado ningún texto."); else di(k, "200 OK", "text/plain", o.llega(t));
        } catch (IOException | InterruptedException | RuntimeException e) { }
    }
    static boolean igual(String a, String b) { return java.security.MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8)); }

    /** Saca el texto de como venga: JSON, formulario o a pelo. Sin saltos de línea ni letras de control. */
    static String texto(String d, String tipo) {
        String t = d, y = tipo.toLowerCase(Locale.ROOT);
        try {
            if (y.contains("json")) { JSONObject j = new JSONObject(d); t = j.optString("texto", ""); if (t.isEmpty() && j.length() == 1) t = j.optString(j.keys().next(), ""); }   // un solo campo con otro nombre también vale
            else if (y.contains("x-www-form-urlencoded")) { t = ""; for (String x : d.split("&")) { int i = x.indexOf('='); if (i >= 0 && (t.isEmpty() || x.startsWith("texto="))) t = URLDecoder.decode(x.substring(i + 1), "UTF-8"); } }
            else if (y.contains("multipart")) { Matcher m = Pattern.compile("\r\n\r\n(.*?)\r\n--", Pattern.DOTALL).matcher(d); t = m.find() ? m.group(1) : ""; }
        } catch (Exception e) { return ""; }
        t = t.replaceAll("[\\p{Cntrl}\\u2028\\u2029]+", " ").trim(); return t.length() > LARGO ? t.substring(0, LARGO) : t;
    }
    static void di(Socket k, String como, String tipo, String t) throws IOException {
        byte[] b = t.getBytes(StandardCharsets.UTF_8); OutputStream o = k.getOutputStream();
        o.write(("HTTP/1.1 " + como + "\r\nContent-Type: " + tipo + "; charset=utf-8\r\nContent-Length: " + b.length + "\r\nConnection: close\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\n"
            + "Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'\r\n\r\n").getBytes(StandardCharsets.ISO_8859_1)); o.write(b); o.flush();
    }

    // ---------- Lo que se hace sin quitar lo que se está viendo ----------
    static final int NADA = 0, SUBE = 1, BAJA = 2, MUDO = 3, PAUSA = 4, SIGUE = 5;
    static int alVuelo(String t) {
        t = java.text.Normalizer.normalize(t.toLowerCase(Locale.ROOT), java.text.Normalizer.Form.NFD).replaceAll("\\p{M}", "").replaceAll("[^a-z0-9 ]", " ").replaceAll(" +", " ").trim().replaceAll("^(?:oye |ok |hola )?sofia |^(?:por favor )| (?:por favor|sofia)$", "").trim();
        if (t.matches("(?:sube|subele|subelo|mas)(?: un poco| mucho| mas)?(?: el| la)?(?: (?:volumen|voz|sonido|alto|fuerte))?(?: un poco| mucho| mas)?")) return SUBE;
        if (t.matches("(?:baja|bajale|bajalo|menos|mas bajo)(?: un poco| mucho| mas)?(?: el| la)?(?: (?:volumen|voz|sonido|alto|fuerte))?(?: un poco| mucho| mas)?")) return BAJA;
        if (t.matches("silencio|(?:quita|apaga) (?:el )?(?:sonido|volumen)|sin sonido")) return MUDO;
        if (t.matches("(?:pon(?:lo)? (?:en |la )?|dale a la |haz una )?pausa(?:lo)?|para(?:lo)?|para (?:la pelicula|el video|la musica|la serie)|pausa (?:la pelicula|el video|la musica|la serie)")) return PAUSA;
        if (t.matches("sigue|continua|reanuda|quita (?:la )?pausa|dale al play|play|sigue (?:con )?(?:la pelicula|el video|la musica|la serie)")) return SIGUE;
        return NADA;
    }
}
