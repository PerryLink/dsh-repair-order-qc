# dsh-repair-order-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-repair-order-qc`는 자동차 정비 작업지시서(수리 명세서)를 위한 DeepSeek Harness(DSH) 오프라인 검증 플러그인입니다. 중국 《자동차 정비 관리 규정》(교통운수부령 2021년 제18호 제4차 개정)에 근거하여 차량 헤더와 정비 항목 행으로 구성된 JSON/YAML 작업지시서에 대해 7가지 항목 누락 및 정산 산술 검사를 수행하고 행 번호·열 이름·차이값과 검토 안내를 제공합니다.

> **근거 및 범위 안내**: `RO-001`~`RO-004`는 《자동차 정비 관리 규정》(교통운수부령 2021년 제18호) 제26조·제33조 원문 인용에 근거하며(증빙은 `rules/evidence/`), `RO-005`~`RO-007`은 대장 정합성 원칙 추론 규칙입니다. 전체 7개 규칙의 기본 심각도는 `warn`입니다. 산술 및 기재 완성도만 확인하며 정비 필요성, 단가 적정성, 순정 부품 진위는 판단하지 않습니다. 또한 제36조의 정비 품질 보증 기간은 자동차 삼보(三包) 보증 수리 기간과 법적으로 구별됩니다.

![dsh-repair-order-qc 도구 카드 스크린샷](docs/assets/dsh-repair-order-qc-tool-card-2026-12-13.png)

## 빠른 시작

1. DeepSeek Harness에 플러그인을 설치하고 활성화합니다.

```bash
dsh plugin --profile <name> add dsh-repair-order-qc
```

### 설치 후 첫 실행 예시

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/RO-001-unsafe.json`)*

2. 대화에서 내장 샘플을 실행하거나 저장소 루트에서 로컬 검증 스크립트를 실행합니다.

```bash
node samples/quickstart/run.mjs
```

예상 출력: `repair_order_qc: 2 issue(s) — error 0, warn 2, info 0` 및 `skipped: 0`.

![빠른 시작 검증 출력](docs/assets/quickstart.png)

## 핵심 기능

- **정비 기록 및 행별 산술 검사(`RO-001`, `RO-002`)**: 각 행에 `customerConcern` 또는 `workDone` 기재 여부를 확인하고 `금액 = 수량 × 단가`(기본 허용 오차 `0.01`)를 검산합니다.
- **세부 합계 및 헤더 정산 대사(`RO-003`, `RO-004`)**: 행별 `amount` 합계와 `total` 일치 여부를 확인하고 부품비·공임 합계 열이 있으면 `partsTotal + laborTotal − discount = total`을 검증합니다.
- **입출고 일자 순서, 중복 검사 및 플레이스홀더(`RO-005`, `RO-006`, `RO-007`)**: 출고일이 입고일보다 앞서지 않는지, `(orderNo, itemName)` 조합이 고유한지, 템플릿 플레이스홀더가 남아 있지 않은지 확인합니다.
- **원문 인용 검증 및 오탐 방지 건너뜀**: 인용 게이트로 증빙 일치성을 확인하며, `partsTotal`/`laborTotal` 열이 없으면 `RO-004`를 오류 대신 `skipped`로 기록합니다.

## 작동 방식

로컬 JSON/YAML 정비 작업지시서(원본 열 이름 유지)를 오프라인 읽기 전용으로 파싱하여 `rules/repair-order-qc.yaml`(`2026.1`) 또는 사용자 지정 규칙으로 7개 규칙을 평가하고 `summary`, `issueCount`, `skippedCount`, `markdown`, `reportJson`을 DSH 도구 카드로 반환합니다.

![dsh-repair-order-qc 워크플로 다이어그램](docs/assets/dsh-repair-order-qc-flow-v5-light.svg)

## 명령, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구 1개를 등록합니다.

| 도구 | 주요 입력 | 출력 요약 |
|---|---|---|
| `repair_order_qc` | `file` 또는 `material`(택1), 선택 `rulesFile`, `only` | `issueCount`, 심각도 집계(`error` / `warn` / `info`), 차이 목록, `skippedCount` |

전체 매개변수와 7개 규칙 설명은 [docs/configuration.md](docs/configuration.md)를 참조하세요.

## 구성

기본 설정으로 7개 규칙이 모두 실행됩니다. 할인율(% 기준)을 기록하는 대장이거나 허용 오차 조정이 필요하면 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본값 `120000` ms)를 설정하세요.

```yaml
dsh-repair-order-qc:
  disabledRules:
    - RO-004
  skipNotes: Ledger records discount rates rather than flat amounts
```

모든 옵션과 규칙 매개변수는 [docs/configuration.md](docs/configuration.md)에 정리되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []` — 고객 차량 정보 업로드나 원본 파일 수정을 하지 않습니다([PRIVACY.md](PRIVACY.md) 참조).
- **할인 기준 제약**: `RO-004`는 `discount`를 정액 차감(`signs: [1, 1, -1]`)으로 간주합니다. 비율 할인 대장은 `RO-004`를 비활성화하세요.
- **산술 범위 한정**: 과잉 정비, 공임 기준 적정성, 부품 정품 여부는 판단하지 않습니다.
- **보안 정책**: 취약점 제보는 [SECURITY.md](SECURITY.md)를 따릅니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **플랫폼**: Windows, macOS, Linux (순수 ESM, 런타임 외부 의존성 없음)

## 확장 및 고급 활용

- **사용자 지정 허용 오차 및 플레이스홀더**: `rules/repair-order-qc.yaml`을 복사해 `RO-002`/`RO-003`의 `tolerance`나 `RO-007`의 `terms`를 조정합니다.
- **자동차 보증 계산과 역할 분담**: 정비 정산 검사는 본 플러그인, 자동차 삼보 보증 계산은 `dsh-warranty-calc`와 병행할 수 있습니다.
- **문제 해결**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 참조하세요.

## FAQ

**`partsTotal`과 `laborTotal` 열이 없는 작업지시서에서 `RO-004`가 오류를 내나요?**
아니요. 해당 열이 없으면 사유와 함께 `skipped`로 기록됩니다.

**동일 작업지시서 번호에 서로 다른 정비 항목이 여러 행 있으면 `RO-006`이 중복으로 오탐하나요?**
아니요. `RO-006`은 `(orderNo, itemName)` 조합 기준으로 중복을 검사합니다.

**모든 산술 검사를 통과하면 정비 청구서가 적정하다는 뜻인가요?**
아니요. 숫자 일관성과 필수 항목만 확인하므로 정비 필요성·가격 적정성·작업 품질은 담당자가 검토해야 합니다.

## 생태계 및 상호운용성

`dsh-repair-order-qc`는 PerryLink의 DeepSeek Harness 플러그인 제품군에 속하며 `dsh-warranty-calc`, `dsh-evidence-check`와 연동됩니다. 전체 목록은 [docs/family.md](docs/family.md)에 있습니다.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

변경 이력은 [CHANGELOG.md](CHANGELOG.md)를 참조하세요. [Apache-2.0](LICENSE) 라이선스로 공개됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
