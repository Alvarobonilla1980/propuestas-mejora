package com.k2fsa.sherpa.onnx;

/** Lo justo para usar la voz de sherpa-onnx 1.12.21 desde Java, sin Kotlin. */
public class OfflineTts {
    private long ptr;
    public OfflineTts(OfflineTtsConfig c) { ptr = newFromFile(c); }
    public boolean vale() { return ptr != 0; }
    public int ritmo() { return getSampleRate(ptr); }
    /** Las muestras de sonido, de -1 a 1. */
    public float[] genera(String t, int quien, float prisa) { Object[] r = generateImpl(ptr, t, quien, prisa); return r == null ? new float[0] : (float[]) r[0]; }
    public void suelta() { if (ptr != 0) delete(ptr); ptr = 0; }

    private native long newFromFile(OfflineTtsConfig c);
    private native void delete(long p);
    private native int getSampleRate(long p);
    private native int getNumSpeakers(long p);
    private native Object[] generateImpl(long p, String t, int quien, float prisa);
}
