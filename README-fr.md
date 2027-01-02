# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-repair-order-qc` est un plugin de vérification hors ligne pour DeepSeek Harness (DSH) destiné à l'audit des ordres de réparation automobile. Fondé sur les *Dispositions de gestion de l'entretien des véhicules à moteur* de Chine (Décret MOT n° 18 de 2021, 4e révision), il contrôle les ordres JSON/YAML (en-tête véhicule + lignes d'intervention) selon 7 règles de complétude et d'arithmétique de facturation.

> **Avis sur les normes et limites** : `RO-001` à `RO-004` citent textuellement les articles 26 et 33 du Décret MOT n° 18 de 2021 (preuves dans `rules/evidence/`), tandis que `RO-005` à `RO-007` sont des contrôles de cohérence par principe. Les 7 règles ont toutes le niveau par défaut `warn`. Le plugin ne contrôle que l'arithmétique et la présence des champs, sans juger la nécessité des travaux, les tarifs ni l'authenticité des pièces. La période de garantie qualité réparation (article 36) est juridiquement distincte de la garantie automobile « Trois Garanties ».

![Capture de la carte d'outil dsh-repair-order-qc](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### À essayer juste après l'installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/RO-001-unsafe.json`)*

2. Exécutez l'exemple inclus dans le chat ou lancez le script local :

```bash
node samples/quickstart/run.mjs
```

Sortie attendue : `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` et `skipped: 0`.

![Résultat du démarrage rapide](docs/assets/quickstart.png)

## Capacités clés

- **Notes d'intervention et arithmétique par ligne (`RO-001`, `RO-002`)** : Vérifie la présence de `customerConcern` ou `workDone` et contrôle `amount = quantity × unitPrice` (`tolerance: 0.01`).
- **Sous-totaux et rapprochement d'en-tête (`RO-003`, `RO-004`)** : Vérifie la somme des `amount` par rapport à `total` et rapproche `partsTotal + laborTotal − discount = total` lorsque la ventilation existe.
- **Chronologie, déduplication et marqueurs (`RO-005`, `RO-006`, `RO-007`)** : Vérifie l'ordre des dates d'entrée/sortie, l'unicité de `(orderNo, itemName)` et l'absence de marqueurs modèles résiduels.
- **Vérification des citations et omission propre** : Sans colonnes `partsTotal`/`laborTotal`, `RO-004` passe proprement en `skipped`.

## Fonctionnement

Le plugin analyse l'ordre de réparation JSON/YAML en lecture seule hors ligne, charge `rules/repair-order-qc.yaml` (`2026.1`) ou un jeu personnalisé, évalue les 7 règles et retourne `summary`, `issueCount`, `skippedCount`, `markdown` et `reportJson` dans la carte DSH.

![Diagramme de flux dsh-repair-order-qc](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## Commandes, outils et interface

Enregistre 1 outil en lecture seule dans DeepSeek Harness :

| Outil | Entrées | Résumé de sortie |
|---|---|---|
| `repair_order_qc` | `file` ou `material` (un requis), optionnels `rulesFile`, `only` | `issueCount`, compteurs (`error` / `warn` / `info`), écarts et `skippedCount` |

Paramètres complets et catalogue des 7 règles dans [docs/configuration.md](docs/configuration.md).

## Configuration

Les 7 règles fonctionnent immédiatement. Si votre registre saisit des pourcentages de remise plutôt que des montants fixes, configurez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (par défaut `120000` ms) :

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

Toutes les options sont détaillées dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : Déclare `network: false`, `writes: []` et `external: []` — aucun envoi et aucune modification des fichiers d'origine ([PRIVACY.md](PRIVACY.md)).
- **Convention de remise** : `RO-004` traite `discount` comme une déduction fixe (`signs: [1, 1, -1]`) ; désactivez `RO-004` pour les remises en pourcentage.
- **Périmètre uniquement arithmétique** : Ne juge ni la pertinence des travaux, ni les barèmes horaires, ni l'origine des pièces.
- **Sécurité** : Consultez [SECURITY.md](SECURITY.md).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Plateformes** : Windows, macOS, Linux (ESM pur, zéro dépendance runtime)

## Extensions et usage avancé

- **Tolérances et marqueurs personnalisés** : Copiez `rules/repair-order-qc.yaml` pour ajuster `tolerance` sur `RO-002`/`RO-003` ou `terms` dans `RO-007`.
- **Complémentarité garantie automobile** : Utilisez ce plugin pour l'audit des factures et `dsh-warranty-calc` pour les calculs de garantie.
- **Dépannage** : Consultez [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Que se passe-t-il si l'ordre ne comporte pas de colonnes `partsTotal` et `laborTotal` ?**
`RO-004` est consigné sous `skipped` avec une explication claire au lieu de générer une erreur.

**`RO-006` signale-t-il un doublon pour plusieurs lignes d'interventions distinctes sous le même numéro d'ordre ?**
Non. `RO-006` contrôle l'unicité sur la clé combinée `(orderNo, itemName)`.

**Réussir tous les contrôles arithmétiques prouve-t-il qu'une facture est justifiée ?**
Non. Le plugin vérifie uniquement la cohérence numérique et les champs requis ; la pertinence technique et tarifaire relève d'une revue humaine.

## Écosystème et interopérabilité

`dsh-repair-order-qc` fait partie de la famille de plugins DeepSeek Harness de PerryLink et complète `dsh-warranty-calc` et `dsh-evidence-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

Historique dans [CHANGELOG.md](CHANGELOG.md). Licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
