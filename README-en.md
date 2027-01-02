# dsh-repair-order-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,019** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-repair-order-qc); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-repair-order-qc` is an offline verification plugin for DeepSeek Harness (DSH) that audits motor vehicle repair orders. Grounded in China's *Motor Vehicle Maintenance Management Provisions* (MOT Decree No. 18 of 2021, 4th revision), it checks vehicle-header plus line-item JSON/YAML repair orders across 7 completeness and settlement arithmetic rules, reporting exact row numbers, column names, discrepancies, and review hints.

> **Standards & Boundary Notice**: Rules `RO-001` through `RO-004` cite verbatim text from Articles 26 and 33 of the *Motor Vehicle Maintenance Management Provisions* (MOT Decree No. 18 of 2021; evidence logs in `rules/evidence/`), while `RO-005` through `RO-007` are `derived-from-principle` consistency checks. All 7 rules default to `warn`. The plugin checks arithmetic and field completeness only—it never determines repair necessity, price fairness, or OEM part authenticity. Note also that the repair quality warranty period under Article 36 is legally distinct from China's Auto Three Guarantees warranty period.

![dsh-repair-order-qc tool card screenshot](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/RO-001-unsafe.json`)*


2. Run the bundled sample (`samples/quickstart/input/RO-001-unsafe.json`) via chat, or execute the local verification script:

```bash
node samples/quickstart/run.mjs
```

Expected output: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` and `skipped: 0`.

**First-run chat prompt:** *"Run `repair_order_qc` on `samples/quickstart/input/RO-001-unsafe.json` to audit line-item math, settlement totals, and intake/delivery chronology."*

![Quickstart verification output](docs/assets/quickstart.png)

## Core Capabilities

- **Service Notes & Line-Item Arithmetic (`RO-001`, `RO-002`)**: Verifies each row records at least `customerConcern` or `workDone` and checks `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Subtotal & Header Settlement Reconciliation (`RO-003`, `RO-004`)**: Sums line `amount` values against header `total` and reconciles `partsTotal + laborTotal − discount = total` when parts/labor totals are present.
- **Date Order, Deduplication & Placeholder Detection (`RO-005`, `RO-006`, `RO-007`)**: Checks that delivery date is not earlier than intake date, enforces unique `(orderNo, itemName)` pairs, and flags leftover template placeholders.
- **Verbatim Citation Verification & Honest Skipping**: Citation checks verify excerpts against `rules/evidence/`; missing `partsTotal`/`laborTotal` columns cause `RO-004` to report `skipped` cleanly.

## How It Works

The plugin parses a JSON/YAML repair order in offline read-only mode (preserving original column labels), loads `rules/repair-order-qc.yaml` (`2026.1`) or a custom rule pack, evaluates all 7 rules deterministically, and returns `summary`, `issueCount`, `skippedCount`, `markdown`, and `reportJson` to the DSH tool card.

![dsh-repair-order-qc workflow diagram](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## Commands, Tools & UI

The plugin registers 1 read-only tool in DeepSeek Harness with a structured tool card:

| Tool | Inputs | Output Summary |
|---|---|---|
| `repair_order_qc` | `file` or `material` (one required), optional `rulesFile`, `only` | `issueCount`, severity counts (`error` / `warn` / `info`), discrepancy list, and `skippedCount` |

See [docs/configuration.md](docs/configuration.md) for full parameter definitions and the 7-rule catalog.

## Configuration

All 7 rules work out of the box. If your ledger records discount percentages instead of discount amounts, or if you need custom rounding tolerances, configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000` ms):

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

All options and rule-level parameters are detailed in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no customer data uploads or file writes (see [PRIVACY.md](PRIVACY.md)).
- **Discount Convention**: `RO-004` treats `discount` as a flat currency deduction (`signs: [1, 1, -1]`); disable `RO-004` for percentage-based ledgers.
- **Arithmetic Scope Only**: Cannot assess whether repairs were necessary, whether unit rates are fair, or whether parts are genuine.
- **Security Policy**: Report vulnerabilities via [SECURITY.md](SECURITY.md).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Platforms**: Windows, macOS, Linux (pure ESM, zero runtime dependencies)

## Extensions & Advanced Usage

- **Custom Tolerances & Placeholders**: Copy `rules/repair-order-qc.yaml` to adjust `tolerance` on `RO-002`/`RO-003` or customize placeholder `terms` in `RO-007`.
- **Pairing with Auto Warranty Checks**: Use `dsh-repair-order-qc` for repair settlement audits and `dsh-warranty-calc` for Auto Three Guarantees warranty calculations.
- **Troubleshooting**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common schema and rounding questions.

## FAQ

**What if my repair order lacks separate `partsTotal` and `laborTotal` columns?**
`RO-004` records itself under `skipped` with a clear explanation instead of guessing a breakdown.

**Will `RO-006` flag a multi-line repair order with different line items under the same order number?**
No. `RO-006` checks uniqueness on the combined `(orderNo, itemName)` key, so distinct items under one order number pass cleanly.

**Does passing all arithmetic checks prove a repair bill is fair?**
No. The plugin verifies numeric consistency and required fields only; necessity, pricing fairness, and workmanship require human inspection.

## Ecosystem & Interoperability

`dsh-repair-order-qc` belongs to the PerryLink DeepSeek Harness plugin family and complements `dsh-warranty-calc` and `dsh-evidence-check`. Browse all 99 family plugins in [docs/family.md](docs/family.md).

## Development & License

Install dependencies, build, and run the full verification suite:

```bash
pnpm install
pnpm run build
pnpm run check
```

See [CHANGELOG.md](CHANGELOG.md) for release notes. Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
<!-- /automd:footer -->
