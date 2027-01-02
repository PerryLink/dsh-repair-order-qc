# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-repair-order-qc` es un complemento de verificación sin conexión para DeepSeek Harness (DSH) que audita órdenes de reparación de vehículos motorizados. Basado en las *Disposiciones de Gestión de Mantenimiento de Vehículos Motorizados* de China (Decreto MOT n.º 18 de 2021, 4.ª revisión), revisa órdenes JSON/YAML con encabezado de vehículo y líneas de servicio mediante 7 reglas de integridad y aritmética de liquidación.

> **Aviso de normas y límites**: Las reglas `RO-001` a `RO-004` citan literalmente los artículos 26 y 33 del Decreto MOT n.º 18 de 2021 (evidencias en `rules/evidence/`), mientras que `RO-005` a `RO-007` son comprobaciones de consistencia derivadas por principio. Todas las 7 reglas tienen nivel predeterminado `warn`. El complemento solo valida aritmética e integridad de campos, sin juzgar necesidad de reparación, razonabilidad de tarifas ni autenticidad de repuestos. El periodo de garantía de calidad de reparación del artículo 36 es legalmente distinto de la garantía «Tres Garantías» del automóvil.

![Captura de tarjeta de herramienta dsh-repair-order-qc](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## Inicio rápido

1. Instale y habilite el complemento en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### Pruebe esto primero tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Ejemplo incluido: `samples/quickstart/input/RO-001-unsafe.json`)*

2. Ejecute el ejemplo incluido en el chat o lance el script local:

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` y `skipped: 0`.

![Resultado de verificación rápida](docs/assets/quickstart.png)

## Capacidades principales

- **Notas de servicio y aritmética por línea (`RO-001`, `RO-002`)**: Verifica que cada fila registre `customerConcern` o `workDone` y comprueba `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Subtotales y conciliación de encabezado (`RO-003`, `RO-004`)**: Suma los importes `amount` frente a `total` y concilia `partsTotal + laborTotal − discount = total` cuando existen columnas de desglose.
- **Orden de fechas, deduplicación y marcadores (`RO-005`, `RO-006`, `RO-007`)**: Comprueba que la fecha de entrega no preceda a la de ingreso, garantiza unicidad de `(orderNo, itemName)` y detecta marcadores residuales.
- **Citas literales y omisión limpia**: Si faltan `partsTotal`/`laborTotal`, `RO-004` se registra como `skipped` sin generar falsos errores.

## Cómo funciona

El complemento analiza la orden de reparación JSON/YAML en modo local de solo lectura, carga `rules/repair-order-qc.yaml` (`2026.1`) o reglas personalizadas, evalúa las 7 reglas y devuelve `summary`, `issueCount`, `skippedCount`, `markdown` y `reportJson` en la tarjeta DSH.

![Diagrama de flujo dsh-repair-order-qc](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura en DeepSeek Harness:

| Herramienta | Entradas | Resumen de salida |
|---|---|---|
| `repair_order_qc` | `file` o `material` (uno obligatorio), opcionales `rulesFile`, `only` | `issueCount`, conteos (`error` / `warn` / `info`), lista de discrepancias y `skippedCount` |

Consulte todos los parámetros y las 7 reglas en [docs/configuration.md](docs/configuration.md).

## Configuración

Las 7 reglas funcionan de fábrica. Si su registro anota porcentajes de descuento en lugar de importes fijos, configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (por defecto `120000` ms):

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

Todas las opciones están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: Declara `network: false`, `writes: []` y `external: []` — sin cargas ni edición de archivos originales ([PRIVACY.md](PRIVACY.md)).
- **Convención de descuento**: `RO-004` asume un importe fijo de deducción (`signs: [1, 1, -1]`); desactive `RO-004` para descuentos porcentuales.
- **Solo alcance aritmético**: No evalúa necesidad de reparación, tarifas ni autenticidad de piezas.
- **Política de seguridad**: Consulte [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS, Linux (ESM puro, cero dependencias en ejecución)

## Extensiones y uso avanzado

- **Tolerancias y marcadores personalizados**: Copie `rules/repair-order-qc.yaml` para ajustar `tolerance` en `RO-002`/`RO-003` o `terms` en `RO-007`.
- **Combinación con garantía automotriz**: Use este complemento para liquidaciones y `dsh-warranty-calc` para cálculos de garantía automotriz.
- **Solución de problemas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**¿Qué ocurre si mi orden no tiene columnas separadas `partsTotal` y `laborTotal`?**
`RO-004` se registra bajo `skipped` con una explicación clara en lugar de fallar.

**¿`RO-006` marcará como duplicado una orden con varias líneas de trabajos distintos bajo el mismo número?**
No. `RO-006` verifica unicidad sobre la clave compuesta `(orderNo, itemName)`.

**¿Superar todas las reglas demuestra que la factura de reparación es justa?**
No. Solo verifica consistencia numérica y campos obligatorios; la necesidad y tarifas requieren revisión humana.

## Ecosistema e interoperabilidad

`dsh-repair-order-qc` pertenece a la familia de complementos DeepSeek Harness de PerryLink y complementa `dsh-warranty-calc` y `dsh-evidence-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

Notas de versión en [CHANGELOG.md](CHANGELOG.md). Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
