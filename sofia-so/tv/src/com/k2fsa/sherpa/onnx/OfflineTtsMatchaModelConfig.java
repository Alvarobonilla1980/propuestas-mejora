package com.k2fsa.sherpa.onnx;

/** La biblioteca (Apache 2.0) busca estos campos por su nombre: no cambiar nombres, tipos ni paquete. */
public class OfflineTtsMatchaModelConfig {
    public String acousticModel = "", vocoder = "", lexicon = "", tokens = "", dataDir = "", dictDir = "";
    public float noiseScale = 1, lengthScale = 1;
}
