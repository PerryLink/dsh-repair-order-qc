# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-repair-order-qc` ist ein lokales Offline-Prüfplugin für DeepSeek Harness (DSH) zur Prüfung von Kfz-Reparaturaufträgen. Auf Grundlage der chinesischen *Vorschriften zur Verwaltung der Kraftfahrzeugwartung* (MOT-Erlass Nr. 18 von 2021, 4. Revision) prüft es JSON/YAML-Reparaturaufträge mit Fahrzeugkopf und Positionszeilen anhand von 7 Vollständigkeits- und Abrechnungsregeln.

> **Norm- und Abgrenzungshinweis**: `RO-001` bis `RO-004` zitieren wörtlich die Artikel 26 und 33 des MOT-Erlasses Nr. 18 von 2021 (Nachweise in `rules/evidence/`), während `RO-005` bis `RO-007` prinzipbasierte Konsistenzprüfungen sind. Alle 7 Regeln haben standardmäßig den Schweregrad `warn`. Das Plugin prüft ausschließlich Arithmetik und Feldvollständigkeit und beurteilt weder Reparaturnotwendigkeit noch Angemessenheit von Preisen oder Originalteil-Echtheit. Die Reparatur-Qualitätsgarantiefrist nach Artikel 36 unterscheidet sich rechtlich von der chinesischen Auto-Drei-Garantien-Frist.

![dsh-repair-order-qc Tool-Card-Screenshot](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DeepSeek Harness installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### Direkt nach der Installation testen

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/RO-001-unsafe.json`)*

2. Beispiel im Chat ausführen oder lokal testen:

```bash
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` und `skipped: 0`.

![Schnellstart-Prüfausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Arbeitsnotizen & Zeilenarithmetik (`RO-001`, `RO-002`)**: Prüft, ob jede Zeile `customerConcern` oder `workDone` enthält, und kontrolliert `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Zwischensummen & Kopfabgleich (`RO-003`, `RO-004`)**: Gleicht die Summe der `amount`-Zeilen mit `total` ab und prüft `partsTotal + laborTotal − discount = total`, sofern Aufteilungsspalten vorhanden sind.
- **Datumsfolge, Duplikate & Platzhalter (`RO-005`, `RO-006`, `RO-007`)**: Prüft Auslieferung nicht vor Annahme, Eindeutigkeit von `(orderNo, itemName)` und verbliebene Platzhalter.
- **Wörtliche Zitatprüfung & sauberes Überspringen**: Fehlen `partsTotal`/`laborTotal`, wird `RO-004` sauber unter `skipped` protokolliert.

## Funktionsweise

Das Plugin liest JSON/YAML-Reparaturaufträge im Offline-Lesemodus, lädt `rules/repair-order-qc.yaml` (`2026.1`) oder eigene Regeln, wertet alle 7 Regeln aus und liefert `summary`, `issueCount`, `skippedCount`, `markdown` und `reportJson` an die DSH-Tool-Card.

![dsh-repair-order-qc Ablaufdiagramm](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## Befehle, Tools und Oberfläche

Registriert 1 schreibgeschütztes Tool in DeepSeek Harness:

| Tool | Eingaben | Ausgabesummary |
|---|---|---|
| `repair_order_qc` | `file` oder `material` (eines erforderlich), optional `rulesFile`, `only` | `issueCount`, Schweregrade (`error` / `warn` / `info`), Abweichungen und `skippedCount` |

Vollständige Parameter und 7 Regeln siehe [docs/configuration.md](docs/configuration.md).

## Konfiguration

Alle 7 Regeln laufen sofort. Falls Rabatte als Prozentsatz statt Festbetrag geführt werden, konfigurieren Sie `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000` ms):

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

Alle Optionen stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline & nur lesend**: Deklariert `network: false`, `writes: []` und `external: []` — keine Uploads, keine Änderungen an Originaldateien ([PRIVACY.md](PRIVACY.md)).
- **Rabattkonvention**: `RO-004` behandelt `discount` als festen Abzugsbetrag (`signs: [1, 1, -1]`); bei Prozentrabatten `RO-004` deaktivieren.
- **Nur Rechenprüfung**: Bewertet keine Reparaturnotwendigkeit, Stundensätze oder Teileechtheit.
- **Sicherheit**: Siehe [SECURITY.md](SECURITY.md).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Plattformen**: Windows, macOS, Linux (reines ESM, keine Laufzeitabhängigkeiten)

## Erweiterungen und fortgeschrittene Nutzung

- **Eigene Toleranzen & Platzhalter**: `rules/repair-order-qc.yaml` kopieren und `tolerance` (`RO-002`/`RO-003`) oder `terms` (`RO-007`) anpassen.
- **Kombination mit Garantieprüfung**: Dieses Plugin für Abrechnungsprüfungen und `dsh-warranty-calc` für Drei-Garantien-Berechnungen verwenden.
- **Fehlerbehebung**: Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Was passiert, wenn mein Auftrag keine getrennten Spalten `partsTotal` und `laborTotal` enthält?**
`RO-004` wird mit klarer Begründung unter `skipped` vermerkt, statt fehlzuschlagen.

**Meldet `RO-006` Duplikate bei mehreren unterschiedlichen Positionen unter derselben Auftragsnummer?**
Nein. `RO-006` prüft Eindeutigkeit auf der Kombination `(orderNo, itemName)`.

**Beweist eine fehlerfreie Rechenprüfung, dass die Rechnung angemessen ist?**
Nein. Es werden nur Rechenkonsistenz und Pflichtfelder geprüft; Notwendigkeit, Preise und Arbeitsqualität erfordern menschliche Prüfung.

## Ökosystem und Interoperabilität

`dsh-repair-order-qc` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness und ergänzt `dsh-warranty-calc` sowie `dsh-evidence-check`. Gesamtkatalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

Änderungshistorie in [CHANGELOG.md](CHANGELOG.md). Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
