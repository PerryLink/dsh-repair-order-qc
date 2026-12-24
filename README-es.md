# dsh-repair-order-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,019** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-repair-order-qc); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-repair-order-qc` es un plugin de verificación sin conexión para DeepSeek Harness (DSH) que audita órdenes de reparación de vehículos motorizados. Basado en las *Disposiciones de Gestión de Mantenimiento de Vehículos Motorizados* de China (Decreto MOT N.º 18 de 2021, 4.ª revisión), revisa órdenes JSON/YAML con encabezado de vehículo y líneas de partida mediante 7 reglas de integridad y aritmética de liquidación, informando números de fila exactos, nombres de columna, discrepancias y sugerencias de revisión.

> **Aviso de normas y alcance**: Las reglas `RO-001` a `RO-004` citan textualmente los artículos 26 y 33 de las *Disposiciones de Gestión de Mantenimiento de Vehículos Motorizados* (Decreto MOT N.º 18 de 2021; registros de evidencia en `rules/evidence/`), mientras que `RO-005` a `RO-007` son comprobaciones de coherencia `derived-from-principle`. Las 7 reglas tienen nivel predeterminado `warn`. El plugin solo comprueba aritmética e integridad de campos: nunca determina la necesidad de reparación, la equidad del precio ni la autenticidad OEM de las piezas. Ten en cuenta también que la garantía de calidad de reparación del artículo 36 es jurídicamente distinta del periodo de garantía «Tres Garantías» de automóviles.

![dsh-repair-order-qc tool card screenshot](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el plugin en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/RO-001-unsafe.json`) en el chat o ejecuta el script local de verificación:

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` y `skipped: 0`.

![Quickstart verification output](docs/assets/quickstart.png)

## Capacidades principales

- **Notas de servicio y aritmética por línea (`RO-001`, `RO-002`)**: verifica que cada fila registre al menos `customerConcern` o `workDone` y comprueba `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Subtotales y conciliación de liquidación en encabezado (`RO-003`, `RO-004`)**: suma los valores `amount` frente al `total` del encabezado y concilia `partsTotal + laborTotal − discount = total` cuando están presentes los totales de piezas y mano de obra.
- **Orden de fechas, deduplicación y detección de marcadores (`RO-005`, `RO-006`, `RO-007`)**: comprueba que la fecha de entrega no sea anterior a la de ingreso, exige pares únicos `(orderNo, itemName)` y señala marcadores de plantilla sin rellenar.
- **Verificación literal de citas y omisiones honestas**: las comprobaciones de citas validan extractos contra `rules/evidence/`; si faltan `partsTotal`/`laborTotal`, `RO-004` se reporta limpiamente en `skipped`.

## Cómo funciona

El plugin analiza una orden de reparación JSON/YAML en modo local de solo lectura (conservando las etiquetas originales de columna), carga `rules/repair-order-qc.yaml` (`2026.1`) o un paquete personalizado, evalúa determinísticamente las 7 reglas y devuelve `summary`, `issueCount`, `skippedCount`, `markdown` y `reportJson` a la tarjeta de herramienta de DSH.

![dsh-repair-order-qc workflow diagram](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura en DeepSeek Harness con una tarjeta estructurada:

| Herramienta | Entradas | Resumen de salida |
|---|---|---|
| `repair_order_qc` | `file` o `material` (uno obligatorio), `rulesFile` y `only` opcionales | `issueCount`, conteos por severidad (`error` / `warn` / `info`), lista de discrepancias y `skippedCount` |

Consulta [docs/configuration.md](docs/configuration.md) para definiciones completas de parámetros y el catálogo de 7 reglas.

## Configuración

Las 7 reglas funcionan de inmediato. Si tu libro registra porcentajes de descuento en lugar de importes fijos, o necesitas tolerancias personalizadas, configura `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (predeterminado `120000` ms):

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: El libro registra tasas de descuento en lugar de importes fijos
```

Todas las opciones y parámetros de reglas se detallan en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: declara `network: false`, `writes: []` y `external: []`: sin carga de datos de clientes ni escrituras de archivos (ver [PRIVACY.md](PRIVACY.md)).
- **Convención de descuento**: `RO-004` trata `discount` como una deducción fija (`signs: [1, 1, -1]`); desactiva `RO-004` en libros basados en porcentajes.
- **Solo alcance aritmético**: no puede evaluar si las reparaciones eran necesarias, si las tarifas son justas ni si las piezas son originales.
- **Política de seguridad**: informa vulnerabilidades mediante [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, cero dependencias en ejecución)

## Extensiones y uso avanzado

- **Tolerancias y marcadores personalizados**: copia `rules/repair-order-qc.yaml` para ajustar `tolerance` en `RO-002`/`RO-003` o personalizar los términos `terms` en `RO-007`.
- **Combinación con garantía automotriz**: usa `dsh-repair-order-qc` para auditar liquidaciones de reparación y `dsh-warranty-calc` para cálculos de las Tres Garantías de automóviles.
- **Solución de problemas**: consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para preguntas frecuentes sobre esquemas y redondeo.

## FAQ

**¿Qué ocurre si mi orden de reparación no tiene columnas separadas `partsTotal` y `laborTotal`?**
`RO-004` se registra en `skipped` con una explicación clara en lugar de adivinar el desglose.

**¿Marcará `RO-006` una orden con varias líneas de partidas distintas bajo el mismo número de orden?**
No. `RO-006` comprueba unicidad sobre la clave combinada `(orderNo, itemName)`, de modo que partidas distintas bajo el mismo número pasan limpiamente.

**¿Superar todas las comprobaciones aritméticas demuestra que la factura es justa?**
No. El plugin solo verifica coherencia numérica y campos obligatorios; la necesidad, la equidad de precios y la calidad del trabajo requieren inspección humana.

## Ecosistema e interoperabilidad

`dsh-repair-order-qc` pertenece a la familia de plugins PerryLink DeepSeek Harness y complementa `dsh-warranty-calc` y `dsh-evidence-check`. Explora los 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Instala dependencias, compila y ejecuta la suite completa de verificación:

```bash
pnpm install
pnpm run build
pnpm run check
```

Consulta [CHANGELOG.md](CHANGELOG.md) para notas de versión. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
