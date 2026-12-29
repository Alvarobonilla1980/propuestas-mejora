# Conceptos

«Proporcional»: se paga solo por los días no parados por ERTE. «Entero»: la columna Unidades enseña el coeficiente, pero el importe no baja.

## Lo que se gana (devengos)
| Código | Nombre en la nómina | Qué es | ERTE |
|---|---|---|---|
| 1000 | Salario Base | Sueldo de la categoría | Proporcional |
| 1001 | Antigüedad | Por los años en la empresa; sube a saltos | Proporcional |
| 1299 | Compl. Puesto Trabajo | Extra por el puesto | Proporcional |
| 1311 | Plus Carretillero | Por llevar carretilla. Mes entero (unidad 1): elevadora 100 €, remolcadora 80 € (esto último, dicho por un trabajador). Puede salir en dos líneas. Hasta marzo de 2025 bajaba también en vacaciones; después no | Proporcional |
| 1280 | Plus de Transporte | Ayuda para ir al trabajo, igual para todos: 91,77 € el mes entero en 2026. En estas nóminas cotiza | Proporcional |
| 1410 / 1411 | P.E. Junio / Diciembre Prorrat. | Paga extra repartida mes a mes: la de junio de enero a junio, la de diciembre de julio a diciembre | Proporcional |
| 1244 | Plus Categoría Superior | Días haciendo un puesto de más categoría: días × precio/día | Por días |
| 1256 / 1257 / 1258 | Plus Nocturnidad (Horas / Días / Mensual) | Trabajo de noche: unidades × precio | Entero |
| 1224 / 1228 | Festivo (Días / Horas) | Trabajo en festivo | Entero |
| 1291 | Plus Complementario | **Horas extra** (confirmado). En 2026, 10,75 € por hora. Cambio previsto para 2027: ver reglas.md | Entero |
| 1365 | Plus Desplazamiento | Quizá por venir a hacer horas extra en días sueltos. **Sin confirmar** | Entero |
| 1292 / 1294 | Ayuda para la Familia / Asistencial y Sanitaria | Ayudas sociales de la empresa. Se piden presentando la **factura** (p. ej. comedor o libros de los hijos) | Entero |
| 1353 | Premio empleado | Premio puntual | Entero |
| 1360 | Compl. SMI | Lo que falta para llegar al salario mínimo | Proporcional |
| 9AT1 | Atrasos | Diferencias de meses anteriores (subida pagada tarde o corrección). Su cotización va aparte en 9CO1 | Entero |
| 1204 | Atrasos | Otra línea de atrasos, que cotiza con el mes | Entero |
| 9AT2 | Compensación Meses Anter. | Sale en negativo: devuelve lo adelantado con /561 | — |
| /561 | A descontar per siguiente | Adelanto para no dejar el mes en negativo; se quita otro mes con 9AT2 | — |
| 1431 | Complemento Prestacion | Suma al neto, no cotiza, sí cuenta para IRPF. Lo que añade la empresa por el ERTE (confirmado) | — |
| PC10 | Complemento IT | Lo que añade la empresa en una baja médica. No cotiza | — |
| PA20 | Prestaciones AT y EP | Prestación de baja asimilada a accidente (p. ej. covid) que adelanta la empresa | — |
| 1804 | Ausencia no remunerada H | Horas no pagadas: resta | — |

## Solo informativos (no suman en el devengado)
| Código | Qué es |
|---|---|
| /3P3 Prestac. Pago Directo | Lo que paga directamente el INSS (p. ej. permiso por nacimiento). Llega aparte |
| 1316 Retribución en Especie | Algo que no es dinero (p. ej. un regalo). No se cobra, pero cotiza |

## Lo que se descuenta
| Código | Qué es |
|---|---|
| /398 | Seguridad Social del trabajador |
| 9CO1 | Seguridad Social de los atrasos |
| /401 | IRPF: adelanto a Hacienda. Unidades = %, Valor base = importe sobre el que se calcula |
| 1815 Payflow | Dinero ya adelantado con la app Payflow. No es una pérdida. El detalle sale en Observaciones |
| /GMB Retencion: Transferencia | Retención que se transfiere a un tercero (embargo). Tratar con discreción |
| 1705 Reembolso Ret.Jud/Embargo | Aparece restando. **Sin confirmar** el motivo |

## Observaciones
0099 vacaciones · 5000 ERTE · 1000 enfermedad no laboral · 0279 enfermedad por epidemia · 3500 permiso por nacimiento
