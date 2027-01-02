# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-repair-order-qc` 是面向 DeepSeek Harness（DSH）的機動車維修工單離線核對外掛。它依據《機動車維修管理規定》（交通運輸部令 2021 年第 18 號第四次修正），對「車輛表頭 + 維修項目明細列」結構的維修工單（JSON / YAML）執行 7 項齊備性與結算算術核查，逐條輸出列號、欄名、差異值與覆核建議。

> **依據與邊界聲明**：`RO-001` 至 `RO-004` 的引文取自《機動車維修管理規定》（交通運輸部令 2021 年第 18 號修正）第二十六、三十三條逐字條文（取證紀錄見 `rules/evidence/`）；`RO-005` 至 `RO-007` 屬台帳自洽原則推論，全部 7 條規則預設級別均為 `warn`。本外掛僅核對工單算術與要素齊備性，不判斷維修是否必要、單價是否合理或配件是否為原廠；此外，該規定第三十六條的「維修品質保證期」不同於汽車三包的「包修期」，兩者不可混用。

![dsh-repair-order-qc 工具卡片截圖](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### 裝完後第一句試試

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(內建範例路徑：`samples/quickstart/input/RO-001-unsafe.json`，零準備直接可測)*

2. 在對話中試跑內建範例（`samples/quickstart/input/RO-001-unsafe.json`），或在儲存庫根目錄執行本機腳本：

```bash
node samples/quickstart/run.mjs
```

範例核對預期輸出 `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` 與 `skipped: 0`。

![快速上手執行結果截圖](docs/assets/quickstart.png)

## 核心能力

- **維修紀錄與列內算術核查（`RO-001`、`RO-002`）**：核查每列是否至少記錄客戶反映或施工內容，並覆核 `金額 = 數量 × 單價`（預設容差 `0.01`）。
- **明細彙總與表頭構成驗算（`RO-003`、`RO-004`）**：核對各列 `amount` 合計是否等於結算總額 `total`，並在表頭具備配件費與工時費合時覆核 `配件費合計 + 工時費合計 − 折扣 = 結算總額`。
- **進出廠時序、工單查重與佔位符偵測（`RO-005`、`RO-006`、`RO-007`）**：校驗出廠日期不早於進廠日期、同一項目下工單號唯一，以及項目名稱欄不殘留 `【】`、`待填` 等範本佔位符。
- **逐字引文溯源與防誤報跳過**：引文門禁確保摘錄與取證檔案一致；缺少配件費/工時費拆分欄時 `RO-004` 自動進入 `skipped` 而非強行報錯。

## 工作原理

外掛以離線唯讀方式解析使用者提供的 JSON/YAML 維修工單（保留原表欄名），載入 `rules/repair-order-qc.yaml`（`2026.1`）或自訂規則集，依序執行 7 項要素與結算驗算，最終回傳包含 `summary`、`issueCount`、`skippedCount`、`markdown` 與 `reportJson` 的結構化工具卡片。

![dsh-repair-order-qc 工作流程圖](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，並在對話區展示核對卡片：

| 工具名 | 主要輸入 | 輸出摘要 |
|---|---|---|
| `repair_order_qc` | `file` 或 `material`（二選一），可選 `rulesFile`、`only` | `issueCount`、分級統計（`error` / `warn` / `info`）、差異清單與 `skippedCount` |

完整參數與 7 條內建規則說明請參閱 [docs/configuration.md](docs/configuration.md)。

## 設定

預設開箱即用即可執行全部 7 條規則。若本機構台帳按折扣率（而非減免金額）登記，或需調整容差與佔位符詞表，可在 DSH 外掛設定中指定 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（預設 `120000` 毫秒）：

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: 本機構台帳按折扣率登記，停用減免額構成校驗
```

完整設定項與規則參數見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線零外聯**：`network: false`、`writes: []`、`external: []`，不上傳客戶車輛資訊或結算資料，不改寫原始工單（詳見 [PRIVACY.md](PRIVACY.md)）。
- **折扣口徑約束**：`RO-004` 假定折扣欄為減免金額（`signs: [1, 1, -1]`）；若台帳登記折扣率，應停用 `RO-004` 或客製規則。
- **僅核對字面算術**：無法識別過度維修、工時定額合理性或配件真偽。
- **安全回報**：安全漏洞通報請見 [SECURITY.md](SECURITY.md)。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行平台**：Windows、macOS、Linux（純 ESM，零執行期外部依賴）

## 擴充與進階

- **自訂容差與佔位符詞表**：複製 `rules/repair-order-qc.yaml`，調整 `RO-002`/`RO-003` 的 `tolerance` 或擴充 `RO-007` 的 `terms` 清單。
- **與三包包修核對分工**：維修工單結算核對使用本外掛，汽車三包退換車與包修期測算可配合 `dsh-warranty-calc` 分別執行。
- **疑難排解**：常見問題與口徑說明見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**工單裡沒有配件費合計與工時費合計兩欄，`RO-004` 會報錯嗎？**
不會。當表頭缺少 `partsTotal` 或 `laborTotal` 時，`RO-004` 會如實進入 `skipped` 並說明原因，不會臆測結算構成。

**同一張工單分多列登記不同維修項目，`RO-006` 會誤報重複嗎？**
不會。`RO-006` 按「工單號 + 項目名稱」組合查重，只有同一工單號下出現相同項目名稱時才會報出。

**為什麼工單金額算術完全一致，仍需要人工審核？**
外掛僅校驗數字乘積、加總與日期邏輯，無法替代接待與品檢人員對維修必要性、工時標準及配件品質的專業判斷。

## 生態與互操作

`dsh-repair-order-qc` 屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-warranty-calc` 及 `dsh-evidence-check` 等外掛配合使用。全部家族外掛清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

在儲存庫根目錄執行以下命令進行安裝、建置與全量校驗：

```bash
pnpm install
pnpm run build
pnpm run check
```

變更紀錄見 [CHANGELOG.md](CHANGELOG.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
<!-- /automd:footer -->
