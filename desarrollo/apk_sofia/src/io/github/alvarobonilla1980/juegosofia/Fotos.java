package io.github.alvarobonilla1980.juegosofia;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Deja que otra app (WhatsApp, correo…) lea el dibujo que se envía, y nada más. */
public class Fotos extends ContentProvider {
    static final String NOMBRE = "mi-dibujo.jpg";
    static File archivo(Context c) { return new File(c.getCacheDir(), NOMBRE); }
    static Uri uri(Context c) { return Uri.parse("content://" + c.getPackageName() + ".fotos/" + NOMBRE); }
    public boolean onCreate() { return true; }
    public String getType(Uri u) { return "image/jpeg"; }
    public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
        if (!NOMBRE.equals(u.getLastPathSegment())) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(archivo(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    public Cursor query(Uri u, String[] cols, String s, String[] a, String o) {
        if (cols == null) cols = new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE };
        MatrixCursor c = new MatrixCursor(cols, 1); Object[] f = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) f[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? NOMBRE : OpenableColumns.SIZE.equals(cols[i]) ? (Object) archivo(getContext()).length() : null;
        c.addRow(f); return c;
    }
    public Uri insert(Uri u, ContentValues v) { return null; }
    public int delete(Uri u, String s, String[] a) { return 0; }
    public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
