package com.k2fsa.sherpa.onnx;

/** La biblioteca (Apache 2.0) busca estos campos por su nombre: no cambiar nombres, tipos ni paquete. */
public class OfflineTtsVitsModelConfig {
    public String model = "", lexicon = "", tokens = "", dataDir = "", dictDir = "";
    public float noiseScale = .667f, noiseScaleW = .8f, lengthScale = 1;
}
