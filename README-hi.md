# dsh-repair-order-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,019** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-repair-order-qc); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## परिचय

`dsh-repair-order-qc` DeepSeek Harness (DSH) के लिए एक ऑफ़लाइन सत्यापन प्लगइन है जो मोटर वाहन मरम्मत आदेशों का ऑडिट करता है। चीन के *मोटर वाहन रखरखाव प्रबंधन प्रावधानों* (MOT डिक्री संख्या 18, 2021, 4था संशोधन) पर आधारित, यह वाहन-शीर्षक और लाइन-आइटम JSON/YAML मरम्मत आदेशों को 7 पूर्णता और निपटान अंकगणित नियमों पर जाँचता है, और सटीक पंक्ति संख्या, कॉलम नाम, विसंगतियाँ और समीक्षा संकेत बताता है।

> **मानक और सीमा सूचना**: नियम `RO-001` से `RO-004` *मोटर वाहन रखरखाव प्रबंधन प्रावधान* (MOT डिक्री 18, 2021; साक्ष्य लॉग `rules/evidence/` में) के अनुच्छेद 26 और 33 का अक्षरशः उद्धरण देते हैं, जबकि `RO-005` से `RO-007` `derived-from-principle` संगति जाँच हैं। सभी 7 नियम डिफ़ॉल्ट रूप से `warn` हैं। प्लगइन केवल अंकगणित और फ़ील्ड पूर्णता जाँचता है—यह मरम्मत की आवश्यकता, मूल्य निष्पक्षता या OEM पुर्ज़ों की प्रामाणिकता तय नहीं करता। साथ ही अनुच्छेद 36 की मरम्मत गुणवत्ता वारंटी अवधि ऑटो थ्री गारंटीज़ वारंटी अवधि से कानूनी रूप से भिन्न है।

![dsh-repair-order-qc tool card screenshot](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DeepSeek Harness में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

2. चैट में बंडल किया गया नमूना (`samples/quickstart/input/RO-001-unsafe.json`) चलाएँ या स्थानीय सत्यापन स्क्रिप्ट निष्पादित करें:

```bash
node samples/quickstart/run.mjs
```

अपेक्षित आउटपुट: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` और `skipped: 0`।

![Quickstart verification output](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **सेवा नोट्स और लाइन-आइटम अंकगणित (`RO-001`, `RO-002`)**: पुष्टि करता है कि प्रत्येक पंक्ति में कम से कम `customerConcern` या `workDone` दर्ज हो और `amount = quantity × unitPrice` (`tolerance: 0.01`) जाँचता है।
- **उपयोग और शीर्षक निपटान मिलान (`RO-003`, `RO-004`)**: लाइन `amount` मानों का योग शीर्षक `total` से मिलाता है और पुर्ज़े/श्रम योग होने पर `partsTotal + laborTotal − discount = total` जाँचता है।
- **तिथि क्रम, डिडुप्लिकेशन और प्लेसहोल्डर पहचान (`RO-005`, `RO-006`, `RO-007`)**: जाँचता है कि डिलीवरी तिथि प्रवेश तिथि से पहले न हो, अद्वितीय `(orderNo, itemName)` युग्म लागू करता है और छूटे हुए टेम्पलेट प्लेसहोल्डर चिह्नित करता है।
- **अक्षरशः उद्धरण सत्यापन और पारदर्शी स्किपिंग**: उद्धरण जाँच `rules/evidence/` से अंशों का मिलान करती है; `partsTotal`/`laborTotal` न होने पर `RO-004` साफ़ रूप से `skipped` में रिपोर्ट होता है।

## यह कैसे काम करता है

प्लगइन ऑफ़लाइन केवल-पठन मोड में JSON/YAML मरम्मत आदेश पार्स करता है (मूल कॉलम लेबल सुरक्षित रखते हुए), `rules/repair-order-qc.yaml` (`2026.1`) या कस्टम नियम पैक लोड करता है, सभी 7 नियमों का नियतात्मक मूल्यांकन करता है और DSH टूल कार्ड पर `summary`, `issueCount`, `skippedCount`, `markdown`, और `reportJson` लौटाता है।

![dsh-repair-order-qc workflow diagram](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## कमांड, टूल्स और UI

प्लगइन DeepSeek Harness में संरचित टूल कार्ड के साथ 1 केवल-पठन टूल पंजीकृत करता है:

| टूल | इनपुट | आउटपुट सारांश |
|---|---|---|
| `repair_order_qc` | `file` या `material` (एक आवश्यक), वैकल्पिक `rulesFile`, `only` | `issueCount`, गंभीरता गणना (`error` / `warn` / `info`), विसंगति सूची और `skippedCount` |

पूर्ण पैरामीटर परिभाषाओं और 7-नियम कैटलॉग के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

सभी 7 नियम तुरंत काम करते हैं। यदि आपका लेज़र छूट राशि के बजाय छूट प्रतिशत दर्ज करता है या कस्टम राउंडिंग सहिष्णुता चाहिए, तो `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, या `timeoutMs` (डिफ़ॉल्ट `120000` ms) कॉन्फ़िगर करें:

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

सभी विकल्प और नियम-स्तरीय पैरामीटर [docs/configuration.md](docs/configuration.md) में विस्तृत हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, और `external: []` घोषित करता है—कोई ग्राहक डेटा अपलोड या फ़ाइल लेखन नहीं ([PRIVACY.md](PRIVACY.md) देखें)।
- **छूट परंपरा**: `RO-004` `discount` को निश्चित कटौती (`signs: [1, 1, -1]`) मानता है; प्रतिशत-आधारित लेज़र के लिए `RO-004` अक्षम करें।
- **केवल अंकगणित दायरा**: मरम्मत की आवश्यकता, इकाई दर की निष्पक्षता या पुर्ज़ों की असलियत नहीं आँक सकता।
- **सुरक्षा नीति**: [SECURITY.md](SECURITY.md) के माध्यम से सुरक्षा समस्याएँ रिपोर्ट करें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज मैनेजर**: `pnpm@11.7.0`
- **प्लेटफ़ॉर्म**: Windows, macOS, Linux (शुद्ध ESM, शून्य रनटाइम निर्भरताएँ)

## एक्सटेंशन और उन्नत उपयोग

- **कस्टम सहिष्णुता और प्लेसहोल्डर**: `RO-002`/`RO-003` पर `tolerance` समायोजित करने या `RO-007` में `terms` अनुकूलित करने के लिए `rules/repair-order-qc.yaml` की प्रति बनाएँ।
- **ऑटो वारंटी जाँच के साथ संयोजन**: मरम्मत निपटान ऑडिट के लिए `dsh-repair-order-qc` और ऑटो थ्री गारंटीज़ वारंटी गणना के लिए `dsh-warranty-calc` का उपयोग करें।
- **समस्या निवारण**: सामान्य स्कीमा और राउंडिंग प्रश्नों के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md) देखें।

## FAQ

**यदि मेरे मरम्मत आदेश में अलग `partsTotal` और `laborTotal` कॉलम न हों तो क्या होगा?**
`RO-004` अनुमान लगाने के बजाय स्पष्ट कारण के साथ `skipped` में दर्ज हो जाता है।

**क्या `RO-006` एक ही आदेश संख्या के तहत विभिन्न आइटम वाली बहु-पंक्ति मरम्मत को डुप्लिकेट बताएगा?**
नहीं। `RO-006` संयुक्त `(orderNo, itemName)` कुंजी पर विशिष्टता जाँचता है, इसलिए एक ही आदेश संख्या में अलग-अलग आइटम साफ़ उत्तीर्ण होते हैं।

**क्या सभी अंकगणित जाँचें पास होना यह सिद्ध करता है कि बिल उचित है?**
नहीं। प्लगइन केवल संख्यात्मक संगति और आवश्यक फ़ील्ड जाँचता है; आवश्यकता, मूल्य निष्पक्षता और कार्य गुणवत्ता के लिए मानवीय निरीक्षण आवश्यक है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-repair-order-qc` PerryLink DeepSeek Harness प्लगइन परिवार से संबंधित है और `dsh-warranty-calc` व `dsh-evidence-check` का पूरक है। सभी 99 परिवार प्लगइन्स [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

निर्भरताएँ इंस्टॉल करें, बिल्ड करें और पूर्ण सत्यापन सुइट चलाएँ:

```bash
pnpm install
pnpm run build
pnpm run check
```

रिलीज़ नोट्स के लिए [CHANGELOG.md](CHANGELOG.md) देखें। [Apache-2.0](LICENSE) लाइसेंस के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
