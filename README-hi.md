# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुरूप) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन लोकल रीड-ओनली प्लगइन
<!-- /automd:compat -->

## परिचय

`dsh-repair-order-qc` मोटर वाहन मरम्मत कार्य आदेशों (Repair Orders) के लिए DeepSeek Harness (DSH) का ऑफ़लाइन सत्यापन प्लगइन है। चीन के *मोटर वाहन रखरखाव प्रबंधन प्रावधान* (MOT आदेश सं. 18, 2021, चौथा संशोधन) पर आधारित, यह वाहन हेडर और पंक्ति-आइटम वाले JSON/YAML कार्य आदेशों की 7 पूर्णता व निपटान अंकगणित नियमों से जांच करता है और पंक्ति संख्या, कॉलम नाम, अंतर व समीक्षा सुझाव लौटाता है।

> **मानक और सीमा सूचना**: `RO-001` से `RO-004` MOT आदेश सं. 18 (2021) के अनुच्छेद 26 व 33 के शब्दशः उद्धरण पर आधारित हैं (साक्ष्य `rules/evidence/` में); `RO-005` से `RO-007` बही-संगति सिद्धांत पर आधारित हैं। सभी 7 नियम डिफ़ॉल्ट रूप से `warn` हैं। यह प्लगइन केवल अंकगणित और फ़ील्ड पूर्णता जांचता है — मरम्मत की आवश्यकता, मूल्य की उचितता या मूल पुर्जों की प्रामाणिकता तय नहीं करता। अनुच्छेद 36 की मरम्मत गुणवत्ता वारंटी अवधि ऑटो थ्री गारंटीज़ अवधि से भिन्न है।

![dsh-repair-order-qc टूल कार्ड स्क्रीनशॉट](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DeepSeek Harness में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### इंस्टॉल के बाद पहली जांच

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(साथ दिया गया सैंपल: `samples/quickstart/input/RO-001-unsafe.json`)*

2. चैट में सैंपल चलाएं या रिपॉजिटरी रूट में लोकल स्क्रिप्ट चलाएं:

```bash
node samples/quickstart/run.mjs
```

अपेक्षित आउटपुट: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` और `skipped: 0`।

![त्वरित शुरुआत सत्यापन आउटपुट](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **सेवा नोट्स व पंक्ति अंकगणित (`RO-001`, `RO-002`)**: प्रत्येक पंक्ति में `customerConcern` या `workDone` की पुष्टि करता है और `राशि = मात्रा × इकाई मूल्य` (`tolerance: 0.01`) जांचता है।
- **उप-योग व हेडर मिलान (`RO-003`, `RO-004`)**: पंक्तियों के `amount` योग का `total` से मिलान करता है और पुर्जे व श्रम कुल होने पर `partsTotal + laborTotal − discount = total` सत्यापित करता है।
- **तिथि क्रम, डुप्लिकेट व प्लेसहोल्डर जांच (`RO-005`, `RO-006`, `RO-007`)**: डिलीवरी तिथि, अद्वितीय `(orderNo, itemName)` जोड़ी और बचे हुए टेम्पलेट प्लेसहोल्डर जांचता है।
- **शब्दशः उद्धरण सत्यापन व स्वच्छ स्किप**: `partsTotal`/`laborTotal` न होने पर `RO-004` बिना गलत त्रुटि के `skipped` में दर्ज होता है।

## यह कैसे काम करता है

प्लगइन ऑफ़लाइन रीड-ओनली मोड में JSON/YAML मरम्मत आदेश पढ़ता है, `rules/repair-order-qc.yaml` (`2026.1`) या कस्टम नियमों से सभी 7 नियम जांचता है और DSH टूल कार्ड में `summary`, `issueCount`, `skippedCount`, `markdown` व `reportJson` लौटाता है।

![dsh-repair-order-qc वर्कफ़्लो आरेख](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## कमांड, टूल और UI

DeepSeek Harness में 1 रीड-ओनली टूल पंजीकृत करता है:

| टूल | इनपुट | आउटपुट सारांश |
|---|---|---|
| `repair_order_qc` | `file` या `material` (एक आवश्यक), वैकल्पिक `rulesFile`, `only` | `issueCount`, गंभीरता गणना (`error` / `warn` / `info`), अंतर सूची और `skippedCount` |

पूर्ण पैरामीटर और 7 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

सभी 7 नियम तुरंत चलते हैं। यदि बही छूट प्रतिशत (फ्लैट राशि नहीं) दर्ज करती है या टॉलरेंस बदलना हो, तो `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` या `timeoutMs` (डिफ़ॉल्ट `120000` ms) सेट करें:

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

सभी विकल्प [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **पूर्णतः ऑफ़लाइन व रीड-ओनली**: `network: false`, `writes: []`, `external: []` — कोई डेटा अपलोड या मूल फ़ाइल संशोधन नहीं ([PRIVACY.md](PRIVACY.md))।
- **छूट नियम**: `RO-004` `discount` को फ्लैट कटौती मानता है (`signs: [1, 1, -1]`); प्रतिशत छूट वाली बही के लिए `RO-004` अक्षम करें।
- **केवल अंकगणितीय सीमा**: अत्यधिक मरम्मत, श्रम दर की उचितता या पुर्जों की असलियत नहीं आंकता।
- **सुरक्षा नीति**: [SECURITY.md](SECURITY.md) देखें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुरूप)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **प्लेटफ़ॉर्म**: Windows, macOS, Linux (शुद्ध ESM, शून्य रनटाइम निर्भरता)

## विस्तार और उन्नत उपयोग

- **कस्टम टॉलरेंस और प्लेसहोल्डर**: `rules/repair-order-qc.yaml` कॉपी कर `RO-002`/`RO-003` का `tolerance` या `RO-007` के `terms` बदलें।
- **ऑटो वारंटी जांच के साथ संयोजन**: मरम्मत निपटान के लिए यह प्लगइन और ऑटो थ्री गारंटीज़ गणना के लिए `dsh-warranty-calc` उपयोग करें।
- **समस्या निवारण**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md) देखें।

## FAQ

**यदि कार्य आदेश में अलग `partsTotal` और `laborTotal` कॉलम न हों तो क्या `RO-004` त्रुटि देगा?**
नहीं। `RO-004` स्पष्ट कारण के साथ `skipped` में दर्ज हो जाता है।

**क्या एक ही ऑर्डर नंबर के तहत अलग-अलग मरम्मत पंक्तियों पर `RO-006` डुप्लिकेट बताएगा?**
नहीं। `RO-006` संयुक्त `(orderNo, itemName)` कुंजी पर विशिष्टता जांचता है।

**क्या सभी अंकगणित जांच पास होना बिल के उचित होने का प्रमाण है?**
नहीं। प्लगइन केवल संख्यात्मक संगति और अनिवार्य फ़ील्ड जांचता है; आवश्यकता व मूल्य समीक्षा मानव निरीक्षक द्वारा की जानी चाहिए।

## इकोसिस्टम और अंतर-संचालनीयता

`dsh-repair-order-qc` PerryLink DeepSeek Harness प्लगइन परिवार का हिस्सा है और `dsh-warranty-calc` व `dsh-evidence-check` के साथ काम करता है। संपूर्ण सूची [docs/family.md](docs/family.md) में है।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

बदलाव [CHANGELOG.md](CHANGELOG.md) में देखें। [Apache-2.0](LICENSE) लाइसेंस के अंतर्गत।

<!-- automd:footer -->
<!-- /automd:footer -->
