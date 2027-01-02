# `dsh-repair-order-qc` 截图分镜与资产清单

## 既有实拍与图示资产（均保留）

1. `docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png`：DSH 对话区 `repair_order_qc` 工具结果卡片（行级差异、分级统计与复核建议）。
2. `docs/assets/quickstart.png`：随包样例 `samples/quickstart/input/RO-001-unsafe.json` 的快速上手验证输出。
3. `docs/assets/dsh-repair-order-qc-flow-v5-light.svg`：离线只读结算核对流程图。
4. `docs/social-preview.png`：仓库社交预览图。

## 补拍建议（如需刷新 1440×900 市场三图）

- **Shot 1（首屏工具卡）**：运行自带样例 `samples/quickstart/input/RO-001-unsafe.json`，完整展示 `2 issue(s) — error 0, warn 2, info 0` 与行号/列名差异定位。
- **Shot 2（无拆分栏防误报跳过）**：展示缺少 `partsTotal`/`laborTotal` 时 `RO-004` 自动进入 `skipped` 并附带原因说明的卡片。
- **Shot 3（市场详情页与隐私脱敏）**：展示 `docs/MARKET-zh.md` 渲染效果，确认不含真实车牌号、VIN 码或车主隐私信息。
