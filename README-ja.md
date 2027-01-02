# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-repair-order-qc` は、自動車整備作業指示書（修理伝票）向けの DeepSeek Harness（DSH）用オフライン検証プラグインです。中国『自動車整備管理規定』（交通運輸部令 2021 年第 18 号第 4 次改正）に基づき、「車両ヘッダー＋整備明細行」構成の JSON / YAML 伝票に対して 7 項目の網羅性・精算検算を実行し、行番号・列名・差異値・確認ポイントを返します。

> **根拠と境界の注記**：`RO-001`〜`RO-004` は『自動車整備管理規定』（交通運輸部令 2021 年第 18 号）第 26 条・第 33 条の逐語引用に基づき（証跡は `rules/evidence/`）、`RO-005`〜`RO-007` は台帳整合性原則からの推論です。全 7 ルールの既定重要度は `warn` です。本プラグインは算術と項目記載のみを検査し、整備の必要性・単価の妥当性・純正部品真偽は判定しません。なお第 36 条の「整備品質保証期間」は自動車三包の「保証修理期間」と法的に異なります。

![dsh-repair-order-qc ツールカード画面](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## クイックスタート

1. DeepSeek Harness にプラグインをインストールして有効化します。

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### インストール後の最初の確認

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(同梱サンプル：`samples/quickstart/input/RO-001-unsafe.json`)*

2. チャットで同梱サンプルを実行するか、リポジトリルートでローカル検証スクリプトを実行します。

```bash
node samples/quickstart/run.mjs
```

期待出力：`repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` および `skipped: 0`。

![クイックスタート検証結果](docs/assets/quickstart.png)

## 主な機能

- **整備記録・行内検算（`RO-001`、`RO-002`）**：各行に `customerConcern` または `workDone` があるか確認し、`金額 = 数量 × 単価`（既定許容差 `0.01`）を検算します。
- **明細合計・ヘッダー構成照合（`RO-003`、`RO-004`）**：明細 `amount` 合計と `total` を照合し、部品代・工賃合計列がある場合は `partsTotal + laborTotal − discount = total` を検証します。
- **入出庫日順・重複検出・プレースホルダ（`RO-005`、`RO-006`、`RO-007`）**：出庫日が入庫日より前でないこと、`(orderNo, itemName)` の一意性、未記入プレースホルダの残留を確認します。
- **逐語引用ゲートと誤検知防止スキップ**：引用整合性を検証し、`partsTotal`/`laborTotal` 列がない場合は `RO-004` を自動的に `skipped` に記録します。

## 動作の仕組み

ローカルの JSON/YAML 修理伝票（元の列名を保持）をオフライン読み取り専用で解析し、`rules/repair-order-qc.yaml`（`2026.1`）またはカスタムルールで 7 項目を評価して、`summary`、`issueCount`、`skippedCount`、`markdown`、`reportJson` を DSH ツールカードへ返します。

![dsh-repair-order-qc ワークフロー図](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 件登録します。

| ツール名 | 主な入力 | 出力サマリー |
|---|---|---|
| `repair_order_qc` | `file` または `material`（いずれか必須）、任意で `rulesFile`、`only` | `issueCount`、重要度件数（`error` / `warn` / `info`）、差異一覧、`skippedCount` |

詳細なパラメータと 7 ルールは [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

初期状態で全 7 ルールが動作します。割引率（金額ではなく割合）で管理している場合や許容差調整には、`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000` ms）を設定します。

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

全設定キーは [docs/configuration.md](docs/configuration.md) に記載しています。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []` を宣言し、顧客車両データ送信や原本書き換えを行いません（[PRIVACY.md](PRIVACY.md) 参照）。
- **割引列の前提**：`RO-004` は割引欄を定額値引（`signs: [1, 1, -1]`）として扱います。割引率台帳では `RO-004` を無効化してください。
- **算術範囲のみ**：過剰整備や工賃妥当性、部品真偽は判定できません。
- **セキュリティ報告**：[SECURITY.md](SECURITY.md) を参照してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **対応プラットフォーム**：Windows、macOS、Linux（純粋 ESM、実行時外部依存なし）

## 拡張と応用

- **許容差・プレースホルダの調整**：`rules/repair-order-qc.yaml` を複製して `RO-002`/`RO-003` の `tolerance` や `RO-007` の `terms` を調整できます。
- **三包保証計算との併用**：整備精算検算は本プラグイン、三包保証判定は `dsh-warranty-calc` と役割分担できます。
- **トラブルシューティング**：[TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照してください。

## FAQ

**`partsTotal` と `laborTotal` 列がない伝票で `RO-004` はエラーになりますか？**
いいえ。列が欠落している場合は理由付きで `skipped` に記録されます。

**同一伝票番号で複数行の異なる作業を記載すると `RO-006` で重複扱いになりますか？**
いいえ。`RO-006` は `(orderNo, itemName)` の組み合わせで重複を判定します。

**すべての検算に通れば請求額は適正と言えますか？**
いいえ。数値と必須項目の整合性のみを検証するため、整備必要性や単価妥当性は人手で確認してください。

## エコシステムと相互運用

`dsh-repair-order-qc` は PerryLink の DeepSeek Harness プラグイン群に属し、`dsh-warranty-calc` や `dsh-evidence-check` と連携できます。全一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

変更履歴は [CHANGELOG.md](CHANGELOG.md) を参照してください。[Apache-2.0](LICENSE) ライセンスで公開されています。

<!-- automd:footer -->
<!-- /automd:footer -->
