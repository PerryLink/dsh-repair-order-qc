# Repair Order Check (`dsh-repair-order-qc`)

An offline, read-only DeepSeek Harness plugin for auditing motor vehicle repair orders. Grounded in China's *Motor Vehicle Maintenance Management Provisions* (MOT Decree No. 18 of 2021, 4th revision), it audits vehicle-header plus line-item JSON/YAML repair orders across 7 completeness and settlement arithmetic rules.

![dsh-repair-order-qc tool card screenshot](assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## What It Checks

- **Service Notes & Line-Item Math (`RO-001`, `RO-002`)**: Confirms each row records `customerConcern` or `workDone` and checks `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Subtotals & Header Reconciliation (`RO-003`, `RO-004`)**: Reconciles line `amount` sums with header `total`, and checks `partsTotal + laborTotal − discount = total` when breakdown columns exist (missing columns cleanly route `RO-004` to `skipped`).
- **Date Order, Deduplication & Placeholders (`RO-005`, `RO-006`, `RO-007`)**: Verifies delivery date is not earlier than intake date, enforces unique `(orderNo, itemName)` pairs, and flags leftover template placeholders.

## Try This First

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/RO-001-unsafe.json`; expected output: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` and `skipped: 0`.)*

![Quickstart verification output](assets/quickstart.png)

## Security & Scope Boundaries

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no uploads and no edits to original orders.
- **Citations & Discount Convention**: `RO-001`–`RO-004` cite verbatim text from Articles 26 and 33 of MOT Decree No. 18 of 2021; `RO-005`–`RO-007` are `derived-from-principle` checks; all 7 default to `warn`. `RO-004` expects flat deduction amounts (disable `RO-004` for percentage discounts).
- **Legal & Review Boundary**: Article 36's repair quality warranty period is distinct from China's Auto Three Guarantees warranty period. Arithmetic checks do not evaluate repair necessity, price fairness, or part authenticity.
