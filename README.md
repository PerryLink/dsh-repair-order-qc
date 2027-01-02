# dsh-repair-order-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,019**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-repair-order-qc)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-repair-order-qc` 是面向 DeepSeek Harness（DSH）的机动车维修工单离线核对插件。它依据《机动车维修管理规定》（交通运输部令 2021 年第 18 号第四次修正），对「车辆表头 + 维修项目明细行」结构的维修工单（JSON / YAML）执行 7 项齐备性与结算算术核查，逐条输出行号、列名、差异值与复核建议。

> **依据与边界声明**：`RO-001` 至 `RO-004` 的引文取自《机动车维修管理规定》（交通运输部令 2021 年第 18 号修正）第二十六、三十三条逐字条文（取证记录见 `rules/evidence/`）；`RO-005` 至 `RO-007` 属台账自洽原则推论，全部 7 条规则默认级别均为 `warn`。本插件仅核对工单算术与要素齐备性，不判断维修是否必要、单价是否合理或配件是否为原厂；此外，该规定第三十六条的「维修质量保证期」不同于汽车三包的「包修期」，两者不可混用。

![dsh-repair-order-qc 工具卡片截图](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/RO-001-unsafe.json`，零准备直接可测)*


2. 在对话中试跑自带样例（`samples/quickstart/input/RO-001-unsafe.json`），或在仓库根目录执行本地脚本：

```bash
node samples/quickstart/run.mjs
```

样例核对预期输出 `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` 与 `skipped: 0`。

**首跑对话示例**：*「用 `repair_order_qc` 核验 `samples/quickstart/input/RO-001-unsafe.json`，检查维修明细算术、结算总额勾稽与进出厂日期顺序。」*

![快速上手运行结果截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **维修记录与行内算术核查（`RO-001`、`RO-002`）**：核查每行是否至少记录客户反映或施工内容，并复核 `金额 = 数量 × 单价`（默认容差 `0.01`）。
- **明细汇总与表头构成验算（`RO-003`、`RO-004`）**：核对各行 `amount` 合计是否等于结算总额 `total`，并在表头具备配件费与工时费合计时复核 `配件费合计 + 工时费合计 − 折扣 = 结算总额`。
- **进出厂时序、工单查重与占位符检测（`RO-005`、`RO-006`、`RO-007`）**：校验出厂日期不早于进厂日期、同一项目下工单号唯一，以及项目名称栏不残留 `【】`、`待填` 等模板占位符。
- **逐字引文溯源与防误报跳过**：引文门禁确保摘录与取证文件一致；缺失配件费/工时费拆分栏时 `RO-004` 自动进入 `skipped` 而非强行报错。

## 工作原理

插件以离线只读方式解析用户提供的 JSON/YAML 维修工单（保留原表列名），加载 `rules/repair-order-qc.yaml`（`2026.1`）或自定义规则集，依次执行 7 项要素与结算验算，最终返回包含 `summary`、`issueCount`、`skippedCount`、`markdown` 与 `reportJson` 的结构化工具卡片。

![dsh-repair-order-qc 工作流程图](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，并在对话区展示核对卡片：

| 工具名 | 主要输入 | 输出摘要 |
|---|---|---|
| `repair_order_qc` | `file` 或 `material`（二选一），可选 `rulesFile`、`only` | `issueCount`、分级统计（`error` / `warn` / `info`）、差异清单与 `skippedCount` |

完整参数与 7 条内置规则说明请参阅 [docs/configuration.md](docs/configuration.md)。

## 配置

默认开箱即用即可运行全部 7 条规则。若本机构台账按折扣率（而非减免金额）登记，或需调整容差与占位符词表，可在 DSH 插件配置中设置 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（默认 `120000` 毫秒）：

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: 本机构台账按折扣率登记，停用减免额构成校验
```

完整配置项与规则参数见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线零外联**：`network: false`、`writes: []`、`external: []`，不上传客户车辆信息或结算数据，不改写原始工单（详见 [PRIVACY.md](PRIVACY.md)）。
- **折扣口径约束**：`RO-004` 假定折扣栏为减免金额（`signs: [1, 1, -1]`）；若台账登记折扣率，应停用 `RO-004` 或定制规则。
- **仅核对字面算术**：无法识别过度维修、工时定额合理性或配件真伪。
- **安全反馈**：安全漏洞上报请见 [SECURITY.md](SECURITY.md)。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行平台**：Windows、macOS、Linux（纯 ESM，零运行时外部依赖）

## 扩展与进阶

- **自定义容差与占位符词表**：复制 `rules/repair-order-qc.yaml`，调整 `RO-002`/`RO-003` 的 `tolerance` 或扩展 `RO-007` 的 `terms` 清单。
- **与三包包修核对分工**：维修工单结算核对使用本插件，汽车三包退换车与包修期测算可配合 `dsh-warranty-calc` 分别执行。
- **故障排查**：常见问题与口径说明见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**工单里没有配件费合计与工时费合计两栏，`RO-004` 会报错吗？**
不会。当表头缺少 `partsTotal` 或 `laborTotal` 时，`RO-004` 会如实进入 `skipped` 并说明原因，不会臆测结算构成。

**同一张工单分多行登记不同维修项目，`RO-006` 会误报重复吗？**
不会。`RO-006` 按「工单号 + 项目名称」组合查重，只有同一工单号下出现相同项目名称时才会报出。

**为什么工单金额算术完全一致，仍需要人工审核？**
插件仅校验数字乘积、加总与日期逻辑，无法替代接待与质检人员对维修必要性、工时标准及配件品质的专业判断。

## 生态与互操作

`dsh-repair-order-qc` 属于 PerryLink 维护的 DeepSeek Harness 插件家族，可与汽车三包包修计算（`dsh-warranty-calc`）及证据核查（`dsh-evidence-check`）等插件配合使用。全部 99 个插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

在仓库根目录执行以下命令进行安装、构建与全量校验：

```bash
pnpm install
pnpm run build
pnpm run check
```

变更记录见 [CHANGELOG.md](CHANGELOG.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
