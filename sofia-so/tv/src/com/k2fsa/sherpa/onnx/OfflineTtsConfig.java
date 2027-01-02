package com.k2fsa.sherpa.onnx;

/** La biblioteca (Apache 2.0) busca estos campos por su nombre: no cambiar nombres, tipos ni paquete. */
public class OfflineTtsConfig {
    public OfflineTtsModelConfig model = new OfflineTtsModelConfig();
    public String ruleFsts = "", ruleFars = "";
    public int maxNumSentences = 1;
    public float silenceScale = .2f;
}
