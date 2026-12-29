---
name: nominas-explicadas
description: Lee y explica nóminas españolas (recibo de salarios) en palabras sencillas, sobre todo las del formato SAP de un centro especial de empleo de logística con ERTE por días. Úsala cuando alguien pase una nómina o pregunte por qué cobra menos, qué es un concepto, cómo afecta el ERTE, los atrasos, el IRPF o la Seguridad Social, o quiera comprobar si las cuentas cuadran o comparar dos meses.
---

# Nóminas explicadas

Hecha a partir de 53 nóminas reales (2020–2026) del mismo formato. Aquí no hay datos de nadie: los ejemplos son inventados.

## Cómo responder
1. Español de España, frases cortas, sin tecnicismos. Si sale una palabra rara de la nómina, se explica al lado.
2. **Primero la respuesta** (cuánto y por qué), después la cuenta.
3. Las cuentas las hace el programa, no la IA: `python3 scripts/leer_nomina.py nomina.pdf`. Si es una foto o escaneo, leer las cifras a mano y repetir las mismas comprobaciones.
4. Distinguir siempre: **sale en la nómina** / **es una regla general** / **es una suposición**. Los conceptos marcados «sin confirmar» en `referencias/conceptos.md` no se dan por seguros.
5. Si algo no cuadra, decir «conviene preguntarlo en Recursos Humanos», con el concepto, el mes y la cifra. No afirmar que la empresa se ha equivocado sin comprobar antes convenio y ausencias.
6. Datos personales (nombre, NIF, afiliación, cuenta, bajas, embargos, discapacidad): no copiarlos en la respuesta, ni en archivos, ni en un repositorio.

## Pasos
1. Pasar el lector. Comprueba devengos, deducciones, neto, Seguridad Social y días pagados.
2. Mirar **Observaciones** (abajo): vacaciones, ERTE, bajas. Ahí suele estar el porqué de casi todo.
3. Explicar en este orden: neto → qué se ha ganado → qué se ha descontado → qué ha cambiado este mes.
4. Para comparar dos meses, ver `referencias/reglas.md` («Por qué cobro menos»).

## Referencias
- `referencias/conceptos.md`: cada código, qué es, si cambia con el ERTE y si cotiza.
- `referencias/reglas.md`: fórmulas comprobadas, porcentajes por año, errores aparentes y preguntas frecuentes.
