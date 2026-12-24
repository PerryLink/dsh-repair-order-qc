# dsh-repair-order-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,019** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-repair-order-qc); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-repair-order-qc` é um plugin de verificação offline para DeepSeek Harness (DSH) que audita ordens de serviço de manutenção automotiva. Baseado nas *Disposições de Gestão de Manutenção de Veículos Motorizados* da China (Decreto MOT N.º 18 de 2021, 4.ª revisão), checa ordens JSON/YAML com cabeçalho do veículo e itens de serviço em 7 regras de completude e aritmética de fechamento, relatando números exatos de linha, nomes de coluna, discrepâncias e dicas de revisão.

> **Aviso de normas e limites**: As regras `RO-001` a `RO-004` citam literalmente os artigos 26 e 33 das *Disposições de Gestão de Manutenção de Veículos Motorizados* (Decreto MOT N.º 18 de 2021; evidências em `rules/evidence/`), enquanto `RO-005` a `RO-007` são verificações de consistência `derived-from-principle`. Todas as 7 regras têm nível padrão `warn`. O plugin verifica apenas aritmética e preenchimento de campos — nunca julga necessidade do reparo, justiça do preço ou autenticidade de peças OEM. Observe também que a garantia de qualidade de reparo do artigo 36 é juridicamente distinta do prazo das «Três Garantias» automotivas.

![dsh-repair-order-qc tool card screenshot](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

2. Execute o exemplo incluído (`samples/quickstart/input/RO-001-unsafe.json`) no chat ou rode o script local de verificação:

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` e `skipped: 0`.

![Quickstart verification output](docs/assets/quickstart.png)

## Principais recursos

- **Notas de serviço e aritmética por item (`RO-001`, `RO-002`)**: verifica se cada linha registra ao menos `customerConcern` ou `workDone` e checa `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Subtotal e conciliação de fechamento no cabeçalho (`RO-003`, `RO-004`)**: soma os valores `amount` contra o `total` do cabeçalho e concilia `partsTotal + laborTotal − discount = total` quando os totais de peças e mão de obra estão presentes.
- **Ordem de datas, deduplicação e detecção de marcadores (`RO-005`, `RO-006`, `RO-007`)**: confirma que a data de entrega não é anterior à de entrada, exige pares `(orderNo, itemName)` únicos e sinaliza marcadores de modelo não preenchidos.
- **Verificação literal de citações e omissões honestas**: valida trechos contra `rules/evidence/`; se faltarem `partsTotal`/`laborTotal`, `RO-004` entra limpo em `skipped`.

## Como funciona

O plugin analisa uma ordem de reparo JSON/YAML em modo offline somente leitura (preservando rótulos originais de coluna), carrega `rules/repair-order-qc.yaml` (`2026.1`) ou um pacote personalizado, avalia deterministicamente as 7 regras e retorna `summary`, `issueCount`, `skippedCount`, `markdown` e `reportJson` no cartão de ferramenta do DSH.

![dsh-repair-order-qc workflow diagram](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura no DeepSeek Harness com cartão estruturado:

| Ferramenta | Entradas | Resumo de saída |
|---|---|---|
| `repair_order_qc` | `file` ou `material` (um obrigatório), `rulesFile` e `only` opcionais | `issueCount`, contagens por severidade (`error` / `warn` / `info`), lista de discrepâncias e `skippedCount` |

Veja [docs/configuration.md](docs/configuration.md) para definições completas de parâmetros e catálogo das 7 regras.

## Configuração

Todas as 7 regras funcionam prontamente. Se seu livro registra percentuais de desconto em vez de valores fixos, ou se precisar de tolerâncias customizadas, configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms):

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Livro registra taxas de desconto em vez de valores fixos
```

Todas as opções e parâmetros de regra estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: declara `network: false`, `writes: []` e `external: []` — sem envio de dados de clientes nem gravação de arquivos (veja [PRIVACY.md](PRIVACY.md)).
- **Convenção de desconto**: `RO-004` trata `discount` como dedução fixa (`signs: [1, 1, -1]`); desative `RO-004` em livros baseados em percentual.
- **Escopo apenas aritmético**: não avalia se os reparos foram necessários, se os preços são justos ou se as peças são genuínas.
- **Política de segurança**: relate vulnerabilidades via [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, zero dependências de execução)

## Extensões e uso avançado

- **Tolerâncias e marcadores personalizados**: copie `rules/repair-order-qc.yaml` para ajustar `tolerance` em `RO-002`/`RO-003` ou personalizar `terms` em `RO-007`.
- **Combinação com garantia automotiva**: use `dsh-repair-order-qc` para auditar fechamentos de reparo e `dsh-warranty-calc` para cálculos das Três Garantias automotivas.
- **Solução de problemas**: consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para dúvidas comuns de esquema e arredondamento.

## FAQ

**E se minha ordem de reparo não tiver colunas separadas `partsTotal` e `laborTotal`?**
`RO-004` entra em `skipped` com uma explicação clara em vez de adivinhar a composição.

**`RO-006` sinaliza uma ordem com várias linhas de itens diferentes sob o mesmo número de ordem?**
Não. `RO-006` verifica unicidade na chave combinada `(orderNo, itemName)`, então itens distintos sob um mesmo número passam sem alerta.

**Passar em todas as checagens aritméticas prova que a conta é justa?**
Não. O plugin verifica apenas consistência numérica e campos obrigatórios; necessidade, justiça de preço e qualidade do serviço exigem inspeção humana.

## Ecossistema e interoperabilidade

`dsh-repair-order-qc` pertence à família de plugins PerryLink DeepSeek Harness e complementa `dsh-warranty-calc` e `dsh-evidence-check`. Veja os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Instale dependências, compile e execute a suíte completa de verificação:

```bash
pnpm install
pnpm run build
pnpm run check
```

Veja [CHANGELOG.md](CHANGELOG.md) para notas de versão. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
