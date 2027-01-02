# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-repair-order-qc` é um plugin de verificação offline para DeepSeek Harness (DSH) voltado à auditoria de ordens de serviço de manutenção automotiva. Baseado nas *Disposições de Gestão de Manutenção de Veículos Motorizados* da China (Decreto MOT n.º 18 de 2021, 4.ª revisão), audita ordens em JSON/YAML com cabeçalho do veículo e itens de serviço por meio de 7 regras de completude e aritmética de fechamento.

> **Aviso de normas e limites**: `RO-001` a `RO-004` citam literalmente os artigos 26 e 33 do Decreto MOT n.º 18 de 2021 (evidências em `rules/evidence/`), enquanto `RO-005` a `RO-007` são verificações de consistência derivadas por princípio. Todas as 7 regras têm padrão `warn`. O plugin verifica apenas aritmética e completude de campos, sem julgar necessidade de reparo, justiça de preços ou autenticidade de peças. O prazo de garantia de qualidade de reparo do artigo 36 é juridicamente distinto da garantia «Três Garantias» automotiva.

![Captura do cartão de ferramenta dsh-repair-order-qc](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### Experimente primeiro após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemplo incluído: `samples/quickstart/input/RO-001-unsafe.json`)*

2. Execute o exemplo incluído no chat ou rode o script local:

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` e `skipped: 0`.

![Saída da verificação rápida](docs/assets/quickstart.png)

## Principais recursos

- **Notas de serviço e aritmética por linha (`RO-001`, `RO-002`)**: Confirma o preenchimento de `customerConcern` ou `workDone` e verifica `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Subtotais e conciliação de cabeçalho (`RO-003`, `RO-004`)**: Soma `amount` das linhas frente a `total` e reconcilia `partsTotal + laborTotal − discount = total` quando as colunas de composição existem.
- **Ordem de datas, deduplicação e marcadores (`RO-005`, `RO-006`, `RO-007`)**: Garante data de entrega não anterior à entrada, unicidade de `(orderNo, itemName)` e ausência de marcadores residuais.
- **Citações literais e pulo honesto**: Quando faltam `partsTotal`/`laborTotal`, `RO-004` entra em `skipped` com justificativa clara.

## Como funciona

O plugin analisa ordens de serviço JSON/YAML em modo offline somente leitura, carrega `rules/repair-order-qc.yaml` (`2026.1`) ou um pacote personalizado, executa as 7 regras e retorna `summary`, `issueCount`, `skippedCount`, `markdown` e `reportJson` no cartão do DSH.

![Diagrama de fluxo dsh-repair-order-qc](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura no DeepSeek Harness:

| Ferramenta | Entradas | Resumo de saída |
|---|---|---|
| `repair_order_qc` | `file` ou `material` (um obrigatório), opcionais `rulesFile`, `only` | `issueCount`, contagens (`error` / `warn` / `info`), discrepâncias e `skippedCount` |

Veja todos os parâmetros e as 7 regras em [docs/configuration.md](docs/configuration.md).

## Configuração

Todas as 7 regras funcionam prontas para uso. Se seu controle registrar percentuais de desconto em vez de valores fixos, configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms):

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

Todas as opções estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []` e `external: []` — sem uploads e sem alteração nos arquivos originais ([PRIVACY.md](PRIVACY.md)).
- **Convenção de desconto**: `RO-004` trata `discount` como dedução fixa (`signs: [1, 1, -1]`); desative `RO-004` para descontos percentuais.
- **Escopo apenas aritmético**: Não avalia necessidade do serviço, tabela de mão de obra ou autenticidade de peças.
- **Segurança**: Consulte [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS, Linux (ESM puro, zero dependências em runtime)

## Extensões e uso avançado

- **Tolerâncias e marcadores personalizados**: Copie `rules/repair-order-qc.yaml` para ajustar `tolerance` em `RO-002`/`RO-003` ou `terms` em `RO-007`.
- **Integração com garantia automotiva**: Use este plugin para conferência de ordens e `dsh-warranty-calc` para cálculos de garantia automotiva.
- **Solução de problemas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**E se minha ordem não tiver colunas separadas `partsTotal` e `laborTotal`?**
`RO-004` registra-se em `skipped` com explicação clara em vez de falhar.

**`RO-006` sinalizará duplicidade em uma ordem com várias linhas de serviços distintos sob o mesmo número?**
Não. `RO-006` valida unicidade na chave combinada `(orderNo, itemName)`.

**Passar em todas as regras comprova que o orçamento de reparo é justo?**
Não. Verifica apenas consistência numérica e campos obrigatórios; necessidade, preços e qualidade exigem revisão humana.

## Ecossistema e interoperabilidade

`dsh-repair-order-qc` pertence à família de plugins DeepSeek Harness da PerryLink e complementa `dsh-warranty-calc` e `dsh-evidence-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

Notas de versão em [CHANGELOG.md](CHANGELOG.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
