package com.k2fsa.sherpa.onnx;

/** La biblioteca (Apache 2.0) busca estos campos por su nombre: no cambiar nombres, tipos ni paquete. */
public class OfflineTtsModelConfig {
    public OfflineTtsVitsModelConfig vits = new OfflineTtsVitsModelConfig();
    public OfflineTtsMatchaModelConfig matcha = new OfflineTtsMatchaModelConfig();
    public OfflineTtsKokoroModelConfig kokoro = new OfflineTtsKokoroModelConfig();
    public OfflineTtsKittenModelConfig kitten = new OfflineTtsKittenModelConfig();
    public int numThreads = 1;
    public boolean debug;
    public String provider = "cpu";
}
