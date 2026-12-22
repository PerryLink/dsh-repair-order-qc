# dsh-repair-order-qc 配置与规则参考

本文档汇总 `dsh-repair-order-qc` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/repair-order-qc.yaml`，版本 `2026.1`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-repair-order-qc` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/repair-order-qc.yaml` | 规则库文件路径（相对插件包根目录或绝对路径） |
| `disabledRules` | `string[]` | `[]` | 停用的规则编号列表；被停用规则将记录于 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；留空时运行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的机构内部备注 |
| `timeoutMs` | `number` | `120000` | 单次核对协作式超时预算（毫秒） |

## 工具输入参数（`repair_order_qc`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地维修工单文件绝对路径（JSON / YAML） |
| `material` | `string` | 与 `file` 二选一 | 内联维修工单文本（JSON / YAML） |
| `rulesFile` | `string` | 否 | 单次调用覆盖规则库路径 |
| `only` | `string[]` | 否 | 单次调用仅执行指定规则编号 |

## 内置规则清单

> 依据《机动车维修管理规定》（交通运输部令 2021 年第 18 号第四次修正）。`RO-001` 至 `RO-004` 引用逐字核验的第二十六、三十三条，`RO-005` 至 `RO-007` 属台账自洽原则推论（`derived-from-principle`），全部 7 条规则默认级别为 `warn`。注意：该规定第三十六条规定的「维修质量保证期」不同于汽车三包的「包修期」，两者依据不同，不可混用。

| 规则编号 | 默认级别 | 依据类型 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `RO-001` | `warn` | direct | 每行至少记录客户反映（`customerConcern`）或施工内容（`workDone`）之一 | 无额外参数 |
| `RO-002` | `warn` | direct | 核对行内算术：`金额 = 数量 × 单价` | `resultField`、`factorFields`、`tolerance: 0.01`；缺可解析数时 `skipped` |
| `RO-003` | `warn` | direct | 核对明细 `amount` 合计是否等于表头结算总额 `total` | `field`、`headerField`、`tolerance: 0.01` |
| `RO-004` | `warn` | direct | 核对表头构成：`配件费合计 + 工时费合计 − 折扣 = 结算总额` | `expression: { op: "sum", fields: [...], signs: [1, 1, -1] }`；缺 `partsTotal`/`laborTotal` 时 `skipped` |
| `RO-005` | `warn` | derived-from-principle | 出厂日期不早于进厂日期（同一天视为不晚于） | 墙上时钟比较；无法解析单独报错 |
| `RO-006` | `warn` | derived-from-principle | 同一项目下的工单号在工单内唯一（按「工单号 + 项目名称」查重） | 忽略空白字符 |
| `RO-007` | `warn` | derived-from-principle | 项目名称栏不残留模板占位符（如 `【】`、`待填` 等） | `terms` 占位符词表可在规则库定制 |

## 自定义规则示例

```yaml
# cordis.yml 中的插件配置示例
- insert:
    - id: dsh-repair-order-qc
      name: dsh-repair-order-qc
      config:
        disabledRules: [RO-004]
        skipNotes: 本机构台账按折扣率登记，停用减免额构成校验
```
