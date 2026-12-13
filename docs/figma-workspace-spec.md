# Figma 작업 공간 사양 · INAD — Adaptive Workstation Design System

파일: `INAD — Adaptive Workstation Design System` (Figma Design, 팀 Drafts)
URL: https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8
소스 오브 트루스 원칙은 `docs/design-workflow.md` 참조. 이 문서는 파일 안에 무엇이 있어야 하는지(페이지·변수·스타일·컴포넌트·프레임)를 정의한다.

## 1. 페이지

| 페이지 | 내용 |
|---|---|
| 00 — Cover & Read Me | 프로젝트명·버전·저장소·프로덕션 URL·원칙·페이지 지도·편집 규칙·명명 규칙 |
| 01 — Current Product Audit | v7.2 캡처(1440×1000 · 1024×768 · 768×1024 · 390×844) + P0/P1/P2 주석 |
| 02 — UX Architecture | 승객→인터뷰→증거→조회→판단→결정→절차 흐름, 단계별 1차/2차 정보·행동·오류 상태, 폼팩터 매핑 |
| 03 — Foundations | 색·간격·반경 변수 스와치, 타입 스케일 견본, 브레이크포인트 참조 프레임 7종 |
| 04 — Components | 컴포넌트 세트(아래 §4) + 짧은 설명 |
| 05 — Patterns | Case Context · Interview Workspace · Evidence Workspace · Document Inspection · Lookup Result · Assessment Summary · Decision Area · Procedure Flow · Mobile Task Navigation · Tablet Inspector |
| 06 — Desktop | Desktop IA — A(2열+레일) · **Desktop IA — D(3구역, 구현 후보)** 1440·1280·1024 |
| 07 — Tablet | 768×1024 (작업 영역 + 인스펙터) · 1024×768 |
| 08 — Mobile | 390×844 과업 4종 + 문서 전체화면 · 430×932 · 320×568 |
| 09 — Procedures | 일반심사 · 입국재심 · 입국불허·송환 · 난민 회부심사 · 출입국사범 조사 · 긴급체포 요건 · 사건 종결 |
| 10 — States & Edge Cases | 로딩·빈 상태·비활성·불가·오류·API 폴백·긴 이름·긴 번역·큰 글자·고대비·긴 문서 필드·조회 결과 없음·복수 쟁점·절차 잠금 |
| 11 — Prototype | 시작 → 일반심사 → 인터뷰 → 자료 → 조회 → 결정 → 재심 → 최종 결정 (프로토타입 링크) |
| 12 — Playground | Component · Desktop · Tablet · Mobile · Typography · Color Sandbox + 4단계 안내 |
| 13 — Archive | 폐기 시안 보관(현재 비어 있음) |

## 2. 변수 (Variables)

컬렉션 4개, 모드 각 1개(`Default`). 모든 변수에 scope와 WEB code syntax(`var(--…)`)를 설정한다.

### Color (`tokens.css` 매핑)

| Figma 변수 | 값 | CSS |
|---|---|---|
| color/bg/canvas | #DFE5EA | `--canvas` |
| color/bg/surface | #F6F8F9 | `--surface` |
| color/bg/subtle | #EDF1F4 | `--surface-2` |
| color/bg/elevated | #FFFFFF | `--elevated` |
| color/bg/panel-head | #E7EDF1 | `--panel-head` |
| color/bg/document | #FBFAF6 | `--document` |
| color/bg/chrome | #14232F | `--chrome` |
| color/bg/chrome-2 | #203746 | `--chrome-2` |
| color/text/primary | #14232D | `--text` |
| color/text/secondary | #435560 | `--text-2` |
| color/text/muted | #66777F | `--text-3` |
| color/text/inverse | #FFFFFF | `--text-inverse` |
| color/text/chrome | #F2F6F8 | `--chrome-text` |
| color/text/chrome-muted | #A9BAC6 | `--chrome-muted` |
| color/border/subtle | #D2DBE1 | `--border-subtle` |
| color/border/default | #B8C5CD | `--border` |
| color/border/strong | #8498A5 | `--border-strong` |
| color/action/primary | #245F86 | `--accent` |
| color/action/hover | #1C5075 | `--accent-hover` |
| color/action/pressed | #174B6C | `--accent-strong` |
| color/action/soft | #E2EDF4 | `--accent-soft` |
| color/action/text | #174D70 | `--accent-text` |
| color/status/success | #286B49 | `--success` |
| color/status/success-soft | #E4F0E9 | `--success-soft` |
| color/status/success-text | #1D593B | `--success-text` |
| color/status/warning | #9A6718 | `--warning` |
| color/status/warning-soft | #F6ECD7 | `--warning-soft` |
| color/status/warning-text | #745012 | `--warning-text` |
| color/status/danger | #A33239 | `--danger` |
| color/status/danger-soft | #F5E3E4 | `--danger-soft` |
| color/status/danger-text | #81272E | `--danger-text` |
| color/status/info | #396F91 | `--info` |
| color/status/info-soft | #E5EEF4 | `--info-soft` |
| color/status/procedure | #5F4A7C | `--sjp` |
| color/status/neutral-soft | #ECEFF3 | `--neutral-soft` |

### Space

| 변수 | 값 | CSS |
|---|---|---|
| space/1 | 4 | `--s-1` |
| space/2 | 8 | `--s-2` |
| space/3 | 12 | `--s-3` |
| space/4 | 16 | `--s-4` |
| space/6 | 24 | `--s-5` |
| space/8 | 32 | `--s-6` |

### Radius

| 변수 | 값 | CSS |
|---|---|---|
| radius/none | 0 | `--r-0` |
| radius/small | 2 | `--r-1` |
| radius/medium | 4 | `--r-2` |
| radius/large | 6 | `--r-3` (모달·시트·절차 화면만) |

### Size (레이아웃 참조)

| 변수 | 값 | CSS |
|---|---|---|
| size/topbar | 48 | `--h-topbar` |
| size/casebar | 44 | `--h-casebar` |
| size/statusbar | 24 | `--h-statusbar` |
| size/tasknav | 56 | `--h-tasknav` |
| size/touch | 44 | (터치 최소 hit) |
| size/zone-left | 320 | `--w-left` |
| size/zone-right | 360 | `--w-right` |
| size/inspector | 300 | `--w-inspector` |

## 3. 텍스트 스타일

Figma에는 시스템 폰트가 없으므로 한글 본문은 `Noto Sans KR`, 코드·ID는 `Roboto Mono`를 시스템 폰트의 대체 견본으로 쓴다(코드는 `--font` / `--mono` 시스템 스택).

| 스타일 | 크기/행간/굵기 | CSS |
|---|---|---|
| type/display | 26 / 32 / Bold | `--fs-display` |
| type/title | 17 / 22 / Bold | `--fs-title` |
| type/section | 13 / 18 / Bold | `--fs-section` |
| type/body | 13 / 20 / Regular | `--fs-body` |
| type/compact | 12 / 17 / Regular | `--fs-compact` |
| type/label | 11 / 15 / Medium | `--fs-label` |
| type/meta | 10.5 / 14 / Regular | `--fs-meta` |
| type/code | 11 / 15 / Roboto Mono Regular | `--mono` |
| type/control | 12 / 16 / Medium(600 대체) | 버튼·탭 라벨 (`.act`, `.iconbtn`, `.qtab`, `.wb-tab`, `.tasknav button`) |

10.5px 미만 텍스트는 만들지 않는다(CLAUDE.md·design-system.md와 같은 하한).

## 4. 컴포넌트 (04 — Components)

| 컴포넌트 | 변형 | 코드 |
|---|---|---|
| Action/Button | Type: Primary · Secondary · Ghost · Danger / State: Default · Hover · Pressed · Disabled | `components.css` `.act.primary` · `.act` · `.act.danger`, 크롬 `.iconbtn` (전용 `.btn` 클래스 없음; Pressed는 코드에 `:active` 규칙이 없어 `--accent-strong` 미사용) |
| Action/Decision | Kind: Clear · Secondary · Refuse · SJP · Special / State: Default · Disabled · Armed | `src/js/ui/decision-desk.js` |
| Navigation/Tab | State: Default · Active / Count: on·off | `.qtab`(질문 분류) · `.wb-tab`(자료 보기), APG 탭 패턴 |
| Navigation/TaskNav | Active: Passenger · Interview · Evidence · Assessment | `src/js/ui/task-nav.js` |
| Navigation/Stepper | Stage: Primary · Secondary · Decision · Followup / Tone: default · warning · danger · info | `src/js/ui/passenger-panel.js` `renderCaseBar` |
| Case/Identity | Density: full · compact | `src/js/ui/passenger-panel.js` |
| Case/Header | Breakpoint: desktop · tablet · mobile | `src/index.html` `.casebar` |
| Case/OpsSummary | Tone: normal · warn · bad | `src/js/ui/shell.js` |
| Interview/Message | Role: officer · alien · interpreter · system · alert | `src/js/ui/interview-panel.js` `renderLog` |
| Interview/Question | State: default · asked · locked · branch | `renderQuestions` |
| Interview/LanguageBar | Mode: ko · en · interpreter · none | `renderLanguage` |
| Document/Selector | State: default · selected · alert · strip-default · strip-selected · strip-alert (v13, ≥1280 자료 띠) | `src/js/ui/document-workbench.js` |
| Document/Field | Width: half · wide | `docFieldRows` |
| Document/Paper | Kind: passport · visa · earrival · pnr · hotel · idcard · biometric · watchlist · letter (세트 없음. v13: `Document/Paper · Passport (v13)` 단독 컴포넌트) | `documentHTML` |
| Lookup/Action | State: default · done · alert(✓ / ! 접두) | `.lookup-tabs button` |
| Lookup/Result | Tone: 정상 · 주의 · 경고 · 치명 | `src/js/ui/system-panel.js` `renderTerminal` |
| Assessment/Readiness | Level: low · mid · ready | `renderMatrix` |
| Assessment/Fact | Status: ok · warn · bad | `renderMatrix` `.ev` |
| Assessment/Basis | Status: pass · review · fail · pending · summary (v13, 패널 접기 요약) / Open: true·false | `src/js/ui/decision-basis.js` |
| Assessment/Clue | Kind: confirm · unresolved · conflict · context · neutral (v13, 진행 중 화면은 neutral만) | `renderClueBoard` · `clueCardsHTML` |
| Procedure/Header | Mode: secondary · refugee · sjp · repatriation | `src/js/ui/procedure-screen.js` |
| Procedure/Step | State: done · active · pending | `.proc-step` |
| Procedure/Row | State: default · done · warn | `.proc-row` |
| Procedure/Action | Kind: primary · good · danger · neutral | `.proc-action` |
| Procedure/Choice · Repatriation addressee (v13) | — | `procedure-screen.js repatAddresseeChoices()` · `.proc-choice` |
| Overlay/Field · Additional ground (v13) | — | `reports.js showRefusalReasons(extras)` · `.reason-extra` |
| Feedback/Toast | Kind: toast · event | `src/js/ui/toast.js` |
| Feedback/Inline | Tone: info · warn · danger · legal | `.inline-note`(대화상자) · `.proc-note`(절차 화면) |
| Feedback/DecisionStamp | Kind: Admit · Refuse | `src/js/ui/views/reports.js showDoc({ stamp })` · `.decision-stamp` |
| Overlay/Dialog | Size: default · wide / Breakpoint: desktop · mobile(sheet) | `src/js/ui/modals.js` |
| Overlay/Callout | — | `src/js/ui/shell.js` `showCallout` |
| Panel/Frame | Head: on·off | `.panel` `.ph` |

## 5. 프레임 목록

06 — Desktop: `Desktop IA — D / 1440×1000 (구현 후보)`, `Desktop IA — D / 1280×800`, `Desktop IA — D / 1024×768`, `Desktop IA — A / 1440×1000 (탐색)`.
07 — Tablet: `Tablet / 768×1024 · 인터뷰`, `Tablet / 768×1024 · 자료`, `Tablet / 1024×768`.
08 — Mobile: `Mobile / 390 · 승객`, `Mobile / 390 · 인터뷰`, `Mobile / 390 · 자료`, `Mobile / 390 · 문서 전체화면`, `Mobile / 390 · 판단`, `Mobile / 430 · 판단`, `Mobile / 320 · 인터뷰`.
09 — Procedures: `Primary`, `Secondary`, `Refusal → Repatriation`, `Refugee referral`, `SJP investigation`, `Arrest review`, `End of case` (데스크톱 1440 + 모바일 390 각 1).
10 — States: 상태별 프레임 14개.
11 — Prototype: Start → Primary → Interview → Evidence → Lookup → Decision → Secondary → Final Decision.
12 — Playground: Component / Desktop / Tablet / Mobile / Typography / Color Sandbox.

## 6. 노드 ID (2026-09-12 기준)

| 페이지 | 섹션 · 프레임 | ID |
|---|---|---|
| 00 Cover | Cover · Read Me | 39:2 · 39:18 |
| 01 Audit | `[Implemented]` 섹션 · as-is 1440 · as-is 390 · 주석 · 캡처 자리 | 37:2 · 37:4 · 37:54 · 37:78 · 37:148 |
| 02 UX Architecture | `[Implemented]` 섹션 · 흐름 · 영역 표 · 폼팩터 표 · IA 후보 표 | 38:2 · 38:4 · 38:29 · 38:147 · 38:193 |
| 03 Foundations | 색 보드 · 간격 보드 · 타입 보드 · 브레이크포인트 7종 | 5:4 · 6:2 · 6:49 · 7:4~7:91 |
| 04 Components | 30세트 (예: Action/Decision 10:47 · Navigation/TaskNav 12:42 · Case/Header 21:219 · Panel/Frame 20:97) · 코드 매핑 표 | 8:4 ~ 21:219 · 39:131 |
| 05 Patterns | `[Implemented]` 섹션 · 패턴 그리드 10종 | 36:2 · 36:4 |
| 06 Desktop | `[Approved]` IA-D 1440 · 1280 · 1024 / `[Exploration]` IA-A 1440 | 25:2 · 25:4 · 26:389 · 26:963 / 26:1536 · 26:1538 |
| 07 Tablet | `[Approved]` 768 인터뷰 · 768 자료 | 27:2 · 27:4 · 27:411 |
| 08 Mobile | `[Approved]` 390 승객·인터뷰·자료·문서 전체화면·판단 · 430 판단 · 320 인터뷰 | 28:2 · 28:4 · 28:154 · 28:329 · 28:555 · 28:669 · 28:864 · 28:1059 |
| 09 Procedures | `[Approved]` 재심 · 송환 · 회부심사 · 사범조사 · 체포 요건 (1440/390) · Primary 흐름 · 사건 종결 | 29:2 · 29:4/29:213 · 29:409/29:585 · 29:748/29:913 · 29:1065/29:1244 · 29:1410/29:1576 · 30:1121/30:1166 · 30:1211/30:1266 |
| 10 States | `[Approved]` 섹션 · 상태 그리드 14종 | 31:2 · 31:4 |
| 11 Prototype | `[Approved]` 섹션 · P1~P8 (시작 지점 34:4) | 34:2 · 34:4 · 34:66 · 34:218 · 34:775 · 34:1287 · 34:1805 · 34:2319 · 34:2409 |
| 12 Playground | `[Exploration]` 섹션 · 안내 · 샌드박스 | 33:2 |
| 13 Archive | 사용법 안내(보관물 없음) | 39:57 |

## 6.1 Astra Redesign 탐색 (2026-09-15 기준)

`[Exploration] Astra Redesign — *` 섹션은 v7.2 `[Approved]` 시안을 대체하지 않는 병렬 탐색이다.
`[Approved]`·`[Implemented]` 섹션은 그대로 두고 복제·재구성한 결과만 이 섹션에 둔다.

| 페이지 | 섹션 | 프레임 · 컴포넌트 |
|---|---|---|
| 03 Foundations | 89:2 | Astra 토큰 탐색 |
| 04 Components | — | Astra/Control 90:87 · Astra/Record 92:101 · Astra/SectionHeading 93:73 · Astra/InterviewMessage 93:98 · Astra/TravelerSummary 95:73 · Astra/Decision 106:74 · Astra/LegalCondition 108:6653 · Astra/Checkbox 121:7140 |
| 06 Desktop | 98:1717 | Primary inspection 1440 98:1718 · **Primary inspection 1280 173:1920** · Compact workstation 1024 111:6642 |
| 07 Tablet | 115:7029 | 768 인터뷰 115:7030 · 768 자료 116:568 |
| 08 Mobile | 112:2495 | 인터뷰 390 112:2496 · 판단 390 114:6772 · 결정 무장 390 114:6870 · 자료 390 114:6944 · 대상자 390 115:732 · 인터뷰 430 115:6974 |
| 05 Patterns | 186:337 | 패턴 10종 그리드 186:339 |
| 11 Prototype | 189:1930 | 모바일 흐름 P1~P6 189:1932 · 189:1946 · 189:1972 · 189:2019 · 189:2045 · 189:2071 |
| 10 States & Edge Cases | 179:141 | 상태 14종 그리드 179:143 |
| 09 Procedures | 116:1476 | 1024: 입국재심 116:1477 · 난민 회부심사 119:753 · 출입국사범 조사 119:789 · 송환지시 119:825 · 긴급체포 요건 검토 121:7141 · 출국대기실 122:7148<br>390: 입국재심 124:820 · 난민 회부심사 133:838 · 출입국사범 조사 135:851 · 긴급체포 요건 검토 135:878 · 송환지시 135:912 · 출국대기실 135:938 |

절차 6종은 코드의 절차 모드와 1:1로 대응한다: `secondary` · `refugee` · `sjp` · `repatriation`
(`legal-engine.js` `procedureMeta`), 그리고 `sjp` 안의 `ARREST_REVIEW` 단계와 `repatriation`의
출국대기실 단계(`repatriationTimeline` 제76조의2). 강제퇴거·출국명령과는 계속 구분한다.

Astra 탐색의 남은 과제(페이지가 아니라 항목): Astra 전용 TaskNav·Dialog·Toast 컴포넌트 부재 · `Astra/Record` 색 전용 상태 · 변형 매트릭스 희소 · `Astra/Decision` 공유 속성 재구성(승인 대기). 01 Audit·02 UX Architecture는 현재 제품을 기록하는 페이지라 Astra 사본을 만들지 않았다.


## 6.2 Astra 컴포넌트의 구조적 제약과 확인된 결함 (2026-09-16 감사)

### 공유 TEXT 속성 — 변형 미리보기가 모두 같은 문자열로 보이는 이유

`Astra/Decision` · `Astra/Record` · `Astra/InterviewMessage` · `Astra/LegalCondition`은
각각 **하나의 공유 TEXT 컴포넌트 속성**으로 주 라벨을 노출한다.

| 세트 | 공유 속성 | 기본값 |
|---|---|---|
| Astra/Decision | `Title#10:30` | 입국 허가 |
| Astra/Record | `Kind#92:0` | 법적 조건 · 확인 전 |
| Astra/InterviewMessage | `Speaker#93:8` | 심사관 |
| Astra/LegalCondition | `Condition#108:2` | 입국금지 해당 여부 · 확인 전 |

그래서 04 페이지의 변형 그리드는 Kind/Type/Speaker/State와 무관하게 **모든 변형이 같은 기본 문자열**을 보여준다.
예: `Astra/Decision`의 Refuse·SJP·Special 변형도 제목이 "입국 허가"로 렌더링된다.

**이것은 사용 시 결함이 아니다.** 실제 인스턴스는 인스턴스별로 속성을 덮어쓴다
(확인: `124:836` Kind=Refuse → "입국 불허가", `133:850` Kind=Refuse → "난민인정심사 불회부").
라이브러리 가독성 문제이며, 변형 텍스트를 직접 편집해 고칠 수 **없다** —
공유 속성의 기본값을 바꾸면 15개 변형 전체가 함께 바뀐다(2026-09-16 실측 확인).
고치려면 공유 속성을 제거하고 Kind별 리터럴 제목으로 재구성해야 하는데,
이는 컴포넌트 계약 변경이며 기존 인스턴스의 덮어쓰기를 모두 잃는다. **작성자 승인 필요.**

### 미해결 결함

- `Astra/Record`는 상태를 **색으로만** 전달한다(아이콘·상태 라벨 레이어 없음).
  세트 description은 "label and icon as well as colour"라고 적고 있어 설명과 실제가 어긋난다.
  단, 실제 인스턴스는 상태어를 텍스트에 담아 쓴다(예: "· 충족", "· 추가 확인", "· 미확인").
- `Astra/Control`은 Kind×State 18조합 중 8개, `Astra/Record`는 24조합 중 8개만 존재한다.

### 2026-09-16 · 6차 · Prototype 추가

`189:1930` `[Exploration] Astra Redesign — Prototype · 모바일 과업 흐름` · P1~P6 · 반응 8개 ·
시작점 `입국심사 흐름 (모바일 390)`.

[Approved] 34:2가 이미 데스크톱 1440 흐름을 다루므로 **중복하지 않고 모바일 390 흐름**을 지었다.
Astra 작업이 가장 두터운 곳이고, 모바일에서만 드러나는 세 가지 동작을 한 흐름에 담을 수 있다.

P1 대상자 → P2 인터뷰 → P3 자료 → P4 판단 (하단 과업 내비게이션)
P4 → P5 (입국 허가 **첫 탭 무장**) → P1 (**두 번째 탭 실행** · 사건 종결 후 다음 승객)
P5 → P4 (`AFTER_TIMEOUT` 4초 = **무장 해제**, 코드의 4초 만료를 그대로 모델링)
P4 → P6 입국재심 절차 (**절차 인계**) → P4 (일반 심사대 보기)

즉 흐름 자체가 법률 불변식을 보여 준다: 단일 탭으로 법적 단계가 바뀌지 않고,
절차는 작업대와 분리된 화면을 가지며, 절차에서 심사대로 되돌아올 수 있다.

핫스팟은 투명 사각형이며 모두 `layoutPositioning: ABSOLUTE`라 프레임 오토레이아웃을 건드리지 않는다
(검증: 6프레임 bleed 0 · 프레임 밖 텍스트 0).

### 2026-09-16 · 5차 · Patterns 추가

`186:337` `[Exploration] Astra Redesign — Patterns` · 그리드 `186:339` · 셀 10종.
[Approved] 36:2와 같은 10개 패턴을 Astra 어휘로 다시 적었다. 각 셀은
제목 · 언제 · 구성 · **근거(실제 Astra 프레임의 노드 id)** 네 줄에 살아 있는 인스턴스 예시를 붙였다.

패턴은 "어떤 컴포넌트를 어떤 순서·크기로" 조합하는지에 대한 규칙이므로,
이번에 Astra에서 실제로 정한 결정들을 규칙으로 승격했다. 예:
- 3 Evidence Workspace — "문서 패널은 반드시 `clipsContent` + `overflowDirection`을 선언한다"
  (1024·1280·768·390에서 흘러넘침을 고치며 매번 적용한 규칙).
- 6 Assessment Summary — 미확인·추가확인을 위로, 충족을 아래로.
- 8 Procedure Flow — 4구역 고정, 절차는 서로 합치지 않고 화면을 따로 가진다.

9 Mobile Task Navigation에는 **Astra 전용 TaskNav 컴포넌트가 아직 없고 프레임에 직접
조판되어 있다**는 사실을 숨기지 않고 적었다(컴포넌트화 미해결).

검증: bleed 0 · 프레임 밖 텍스트 0 · 10.5px 미만 0.

### 2026-09-16 · 4차 · States & Edge Cases 추가

`179:141` `[Exploration] Astra Redesign — States & Edge Cases` · 그리드 `179:143` · 셀 14종.
[Approved] 31:2와 같은 14개 상태를 Astra 컴포넌트 어휘로 다시 구성했다.
CLAUDE.md 원칙대로 **각 셀은 코드에 실제로 존재하는 렌더 경로**를 근거로 적었고,
셀 설명에 해당 파일·함수를 명시했다(예: `system-panel.js` `state.queries` 빈 배열,
`start-screen.js:39` `live.status === 'fallback'`, `legal-engine.js` `validateArrestExecution`).

새 기능을 가정하지 않았다. 컴포넌트로 표현할 수 없는 두 가지는 인스턴스 대신 직접 조판했다:
09 `pref-large-text`(13→15 / 12→13.5 비교)와 10 `pref-high-contrast`(배경 틴트 없이 좌측 3px 선).

법률 불변식 확인:
- 12는 조회 결과를 사실로만 적고 "이 기록 자체가 입국불허 사유로 자동 연결되지 않는다"를 명시.
- 14는 `ARREST_REQUIREMENTS` 3개를 개별 체크로 두고, 버튼을 비활성으로 숨기는 대신
  `validateArrestExecution`이 관문임을 적었다 — 코드와 같고, 자동 체포가 아니다.
- 13은 6.2에서 고친 `Astra/LegalCondition`을 실제 조합에서 검증한다:
  Fail(적색) · Review(앰버) · Pending(흰색+파선)이 서로 구별된다.

검증: bleed 0 · 프레임 밖 텍스트 0 · 10.5px 미만 0 · 그리드가 섹션 안에 들어감.

### 2026-09-16 · 3차 · Desktop 1280 추가

`173:1920` `Astra / Primary inspection / 1280×800` — [Approved] IA-D와 같은 1280×800로 맞췄다.
1024를 늘린 것이 아니라 **밴드가 다르다**: CLAUDE.md상 1024–1279는 288·유동·320,
≥1280은 320·유동·360이다. 1440에서 복제한 뒤 폭만 줄이면 구역이 320·568·360으로
자동 정렬된다(evidence가 FILL) — 즉 1280은 좁은 1440이지 넓은 1024가 아니다.

세로 예산이 1440보다 200px 짧아(800) 세 곳이 넘쳤고, 기준을 나눠 처리했다.

- `173:1962` Evidence / source document — `clips:false`로 형제 위에 **39px 흘러넘침**(진짜 결함).
  1024가 같은 문제를 푸는 방식(문서 패널을 축소 + 스크롤 영역 선언)을 그대로 적용해
  384 → 345, `clipsContent` + `overflowDirection: VERTICAL`. 구역 합계 656 = 구역 높이 656.
- `173:1940` Interview 대화록(265/324)과 `173:1995` 법적 조건 목록(304/384)은 **건드리지 않았다.**
  둘 다 `clipsContent` + `overflowDirection: VERTICAL`로 선언된 스크롤 영역이고,
  경계에서 행이 잘리는 것은 "아래에 더 있다"는 정상적인 스크롤 어포던스다.
  (같은 판단을 1024 프레임에서 이미 내렸다.)
- 상태바 텍스트는 1440용 1408px 고정이라 1280에서 144px 넘쳤다 → `FILL`(1264px).

10.5px 미만 텍스트 0 · 프레임 밖 텍스트 0 · 잔여 bleed 0.

### 2026-09-16 · 2차 (시안 개선)

- `Astra/LegalCondition` **State=Pending과 State=Review가 완전히 동일**하던 문제를 해소했다.
  Pending은 "아직 조회하지 않음", Review는 "확인했고 추가 확인 필요" — 의미가 다른데 둘 다 앰버였다.
  Pending을 흰 배경 + **파선 테두리**(`color/border/strong`) + 보조 텍스트색(`color/text/secondary`)으로 바꿔
  색 외의 채널로도 구분되게 했다. 나머지 네 상태는 그대로 두었다.
  06 Desktop 기준 Pending 2개 · Review 4개 인스턴스가 이제 구별된다 —
  "해야 할 조회"와 "확인된 쟁점"이 한눈에 갈린다.
- `Astra/Control` **State=Loading이 State=Disabled와 시각적으로 동일**하던 문제 —
  하단에 2px 진행 표시(`color/action/primary`, absolute 배치)를 추가했다. 오토레이아웃은 건드리지 않았다.

두 변경 모두 기존 semantic token에 바인딩했고, 공유 TEXT 속성·인스턴스 덮어쓰기·레이아웃 구조는 건드리지 않았다.

### 2026-09-16에 고친 것

- 컴포넌트 세트 5개가 `clipsContent`로 모든 변형의 오른쪽 16px을 잘라내던 문제 — 프레임 폭 확장
  (Control 160→192 · Record 328→360 · InterviewMessage 296→328 · LegalCondition 360→392 · Checkbox 440→472).
- `111:6733` 1024 프레임의 상태바 텍스트가 1408px로 프레임 밖 400px까지 뻗던 문제 — `FILL`로 변경(1008px).
- `124:820` 입국재심 390 프레임의 좌우 여백이 다른 5개와 달리 12px이던 문제 — 16px로 통일.


## 7. 알려진 제한

- **MCP 페이지 목록**: `get_metadata`를 `nodeId` 없이 호출하면 문서의 전체 페이지가 아니라 **현재 로드된 페이지 1개만** 반환한다. 실제 페이지 목록은 `use_figma`에서 `figma.root.children`로 확인해야 한다. 이 차이 때문에 "페이지가 `00 — Cover & Read Me` 하나뿐"이라는 잘못된 보고가 나온 적이 있다(2026-09-15 확인: 14개 페이지 · 변수 57개 · 컴포넌트 세트 34개 모두 존재).
- **Code Connect**: 현재 Figma 플랜(Dev/Full seat · Organization/Enterprise 필요)에서 `add_code_connect_map`가 거부된다. 대체 매핑: 각 컴포넌트 세트의 description(렌더러·파일 경로), 위 §4 표, 04 페이지 "코드 매핑" 표. 플랜이 바뀌면 §4 표대로 Javascript 라벨 매핑을 추가한다.
- **래스터 업로드**: 작업 환경의 네트워크 정책이 figma.com 업로드를 차단하므로 01 Audit 페이지는 와이어프레임·주석으로 구성했고 캡처는 `docs/audit/v7.2/`에 있다. 사람이 "캡처 자리" 프레임에 끌어다 놓는다.

- **파일 이름**: 플러그인 API로는 문서 이름을 바꿀 수 없다(`Setting the document name is currently not supported`). 또한 `figma.root.name`은 원격 MCP 세션에서 실제 파일 제목 대신 `Document`를 반환하므로 **파일 이름의 근거로 쓰면 안 된다**. 실제 이름은 Figma UI 또는 공유 URL 슬러그로 확인한다(2026-09-16 기준 URL 슬러그는 `INAD — Adaptive Workstation Design System`).

## 8. 상태 표기(승인 흐름)

섹션 이름 접두어로 관리한다: `[Exploration]`, `[Review]`, `[Approved]`, `[Implemented]`. 필 뱃지를 만들지 않는다. 구현 대상은 `[Approved]` 섹션 안의 프레임 또는 작업 지시에서 명시한 프레임뿐이다.

## 9. v9.0 코드 → Figma 동기화 대기 (2026-10-01)

v9.0은 코드가 먼저 바뀌었다(작업 지시: 안정성·제품 품질 개편). Figma 파일은 **수정하지 않았다**: 변수 값을 바꾸면
`[Approved]`·`[Implemented]` 프레임의 모습도 함께 바뀌는데, 그 섹션은 자동화에 읽기 전용이기 때문이다(CLAUDE.md).
사람이 아래 표대로 반영한 뒤 해당 섹션을 `[Implemented]`로 표기한다. 이름은 하나도 바뀌지 않았다.

### 변수 값 (Color)
| Figma 변수 | Figma 값(§2) | 코드 값(v9.0) | 이유 |
|---|---|---|---|
| color/bg/canvas | #DFE5EA | #E6EAEE | 패널과의 대비를 낮춰 차분한 바닥 |
| color/bg/surface | #F6F8F9 | #FFFFFF | 패널 본문 흰색 |
| color/bg/subtle | #EDF1F4 | #F3F5F7 | 가라앉은 영역 |
| color/bg/panel-head | #E7EDF1 | #FFFFFF | 회색 제목 띠 대신 구분선 |
| color/border/subtle | #D2DBE1 | #E0E5E9 | 흰 패널 기준 |
| color/border/default | #B8C5CD | #C4CED5 | 흰 패널 기준 |
| color/text/muted | #66777F | #5B6B74 | 모든 바탕에서 10.5–11px 텍스트 ≥4.5:1 (이전 3.9–4.4:1) |

### 레이아웃·컴포넌트 (코드 기준, `src/styles/*`)
- Case/Header: 단계 칩은 스테퍼와 같은 단계를 말할 때(일반심사·입국재심) ≥1024에서 숨김, 일반심사 점은 중립색. 처리시간 옆 감찰은 "감찰 n/한도" 텍스트 + 한도 수만큼의 점(6·4·3). 판단 준비도 미터는 사건 헤더에서 제거(판단 패널에만).
- Case/Identity: 태도·긴장·협조 막대와 행동 칩, 의사소통 상태는 중립 회색만(이전: 성공·경고·위험 색).
- Interview/Message: 진술 본문 13px(body). Interview/LanguageBar: 모드+언어 버튼 한 줄, 안내 문장은 아래 한 줄(전체 문장은 title).
- 대상자 구역은 왼쪽 열 높이의 최대 42%를 쓰고 스크롤, 나머지는 인터뷰(질문 목록 1280×800에서 93px).
- Action/Decision: 무장 상태에 "다시 눌러 확정" 문구, 비활성 사유는 `#actionHint`. 결정 데스크 밖 계속 버튼은 Action/Button Primary(accent), 파괴적 확인은 Danger — 판정 색(clear/secondary/refuse/sjp)은 판정에만.
- Settings 토글 → Switch(트랙+노브, 켬일 때 트랙만 accent). Figma에 Overlay/Switch 컴포넌트가 없으므로 새로 만들 때 이 모양을 따른다.
- 한국어 UI에서 장식용 영어 라벨(절차 kicker, 초상 LIVE, 문서 유형 코드, NORMAL OPS) 숨김.
- 문서 선택기: 추가 확인 문서에 "! 추가 확인" 텍스트, 선택된 경고 문서는 accent 선택 띠 유지.
- 모노스페이스는 ID·MRZ·PNR·코드·숫자에만(법조문 표기·상태 문장·시계 라벨 제외), 시계는 HH:MM:SS.
- Procedure/*: 절차 화면은 사람·현재 단계·전체 순서·불가 사유(`is-blocked` + 이유)·근거 기록(`proc-record`)·돌아가기를 항상 표시. 긴급체포 집행은 외곽선 danger + "요건 확인 n/3" (Astra의 채움 빨강 CTA는 채택하지 않음).

### Astra 탐색안에서 채택하지 않은 것
§6.1–6.2의 Astra(`[Exploration]`)는 영역별로 비교했다. 채택: 판정 근거가 아닌 값의 중립 표기, 무장 상태 문구, 비활성 사유 문구, 한 화면 한 주요 행동. 보류(승인 필요): 결정 데스크 재배치(판정 쌍 + 절차 버튼), 판단 목록 단일화·정렬, 진술 기록의 초상 제거, 1279px 이하 문서 가로 탭, 운영 바 축소. 채택하지 않음: 초상·여권 사진 제거, 단일 질문 표시, 채움 빨강 긴급체포 버튼, 중복된 "일반 심사대 보기", KPI·운영 바 제거.


## 10. v10 Live Interview — 코드 → Figma 동기화 (2026-10-02)
코드가 먼저 바뀌었다(브랜치 `claude/relaxed-edison-iux1mv`, PR #13).
- **완료 · 변수**: `Color` 컬렉션에 `color/booth/{bg, plate, line, text, muted}` = `#111B21 · #18252C · #283840 · #E9EEF1 ·
  #A3B3BD`(WEB 코드 구문 `var(--booth)` · `var(--booth-2)` · `var(--booth-line)` · `var(--booth-text)` · `var(--booth-muted)`),
  `Size` 컬렉션에 `size/booth-width` = 304(설명: 1280–1439는 280, `var(--w-booth)`). 범위는 같은 그룹의 기존 변수와 동일
  (배경 FRAME_FILL·SHAPE_FILL, 선 STROKE_COLOR, 글자 TEXT_FILL, 너비 WIDTH_HEIGHT). 기존 변수 이름 변경·삭제 없음.
  변수 ID `VariableID:192:2`–`192:7`.
- **완료 · 섹션(06 — Desktop)**: `[Implemented] v10 Live Interview — 코드 구현 캡처 (PR #13 병합 2026-10-02)` (`194:2021`) — 시작 화면,
  인터뷰 1440·1280·1024, 낮은 확신 확인, 인터뷰 설정 시트, 음성 동의 시트, 디브리핑, 빠른 근무, 390 승객·인터뷰, 844×390.
  `[Exploration] v10 Live Interview — 방향 A/B/C` (`194:2061`) — A(채택)·A 390·B·C·v9 기준선.
  PR #13 병합 후 `[Review]` → `[Implemented]`로 승격 완료(자동화가 만든 노드).
- **미완료 · 이미지**: 각 프레임은 실제 크기의 빈 프레임과 저장소 경로 메모(`source-note`)만 있다. 이미지 업로드 경로
  `mcp.figma.com`이 작업 환경의 네트워크 정책에서 403으로 차단됐다. 원본: `design/v10/review/figma-sync/*.webp`(현재 빌드
  캡처), `design/v10/review/proto-*.webp`, `v9-before-1440.webp`. 허용 후 같은 프레임 ID에 채우기로 넣는다.
- **미완료 · 컴포넌트**: 부스(초상 + 자막 + 상태), 질문 바(입력 · 말하기 · 질문 · 상태/후보 칩), 진술 기록 행, 제안 탭 행,
  디브리핑 섹션은 아직 Figma 컴포넌트가 아니다. 코드가 소스 오브 트루스이며 캡처가 시각 기준이다.

## ATLAS continuation · 2026-10-29

Added page `15 — ATLAS country foundations` and section `[Implemented] ATLAS · procedural foundations · 2026-10-29`.
Editable references: [CA 232:8](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=232-8), [GB 232:132](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=232-132), [NZ 232:248](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=232-248).
These reference desktop information hierarchy. Runtime viewport evidence is under `docs/atlas/screenshots/`.

Existing frames and library definitions were not edited. The table above predates current `tokens.css`: several neutral colors already differ. ATLAS preserves runtime tokens, reuses matching variables, and adds an isolated three-color code snapshot for new frames. Global variable reconciliation and editable tablet/mobile variants remain follow-up work; see `docs/atlas/DESIGN_DECISIONS.md`.

## ATLAS country desks · 2026-11-03 (code first)

These token additions come from the code (`src/styles/tokens.css`). The Figma Variables to match them are a collection named **Country desk** with modes KR, CA, GB and NZ:

| Variable | KR | CA | GB | NZ |
|---|---|---|---|---|
| `color/desk/mark` (`--desk`) | = `--accent` #245f86 | #22717a | #45539c | #5c6b2f |
| `color/desk/soft` (`--desk-soft`) | = `--accent-soft` #e2edf4 | #e0eef0 | #e7e9f5 | #eef1e0 |
| `color/bg/chrome` (`--chrome`) | #14232f | #15282b | #171c32 | #1f231a |
| `color/bg/chrome-2` (`--chrome-2`) | #203746 | #21393d | #252b47 | #2e3426 |
| `color/text/chrome-muted` (`--chrome-muted`) | #a9bac6 | #a6bfc2 | #b1b8d6 | #bcc4a6 |

Existing variables are not renamed. The CA, GB and NZ chrome values override the shared chrome only when the high-contrast setting is off. Runtime evidence is in `docs/v11/screenshots/*`.

**Sync status (2026-11-03):** the new collection `ATLAS / Country desk` (`VariableCollectionId:236:2`) has modes KR, CA, GB and NZ, five variables (`236:3` to `236:7`), explicit scopes and WEB code syntax.
- **KR mode:** each value is an alias of the existing `Color` variable (`color/action/primary`, `color/action/soft`, `color/bg/chrome`, `color/bg/chrome-2`, `color/text/chrome-muted`).
- **Existing collections, frames and the `[Implemented] ATLAS · procedural foundations` section were not touched.**
- **Frames:** section `[Implemented] ATLAS · country desks · 2026-11-03` on page `15 — ATLAS country foundations` ([https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=237-84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=237-84)).
  - **Counter focus (대면) · 1440 × 1000:** [CA 246:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=246-84) · [GB 246:238](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=246-238) · [NZ 246:385](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=246-385). The layout is the same for every country (person · interview · evidence over notes); the chrome and desk marks differ.
  - **Counter focus, interview task · tablet 768 × 1024:** [CA 247:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=247-84) · [GB 247:183](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=247-183) · [NZ 247:282](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=247-282). **Phone 390 × 844:** [CA 248:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=248-84) · [GB 248:156](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=248-156) · [NZ 248:228](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=248-228).
  - **System focus · 1440 × 1000:** [CA 239:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=239-84) · [GB 240:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=240-84) · [NZ 241:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=241-84).
  - **Compact (work area + inspector), evidence task · 1024 × 768:** [CA 245:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=245-84) · [GB 245:188](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=245-188) · [NZ 245:279](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=245-279).
  - **Phone, evidence task · 390 × 844:** [CA 242:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=242-84) · [GB 242:172](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=242-172) · [NZ 242:247](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=242-247).
  - **Tablet (work area + inspector), evidence task · 768 × 1024:** [CA 243:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=243-84) · [GB 243:209](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=243-209) · [NZ 243:331](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=243-331).
- **How they were made:** every frame is editable layers (frames, rectangles, text in Noto Sans KR / Roboto Mono; no raster UI). The geometry, colours and text come from the running app's computed styles in a mid-review state (passenger called, one question asked, first document reviewed).
  - Scroll zones are clipping frames.
  - Each frame sets the `ATLAS / Country desk` mode for its country, and its chrome, desk-mark and desk-soft fills are bound to those variables (15–25 bound fills per frame). Switching a frame's mode recolours it.
  - `html_to_figma` was not usable because `mcp.figma.com` is blocked by this environment's network policy, so the frames were built with the Plugin API.
  - Disabled buttons (an already-asked question, a locked follow-up, compare/clear with nothing selected) carry the runtime `.act:disabled` opacity of .45.
- **Country selection:** the dialog that opens from the start screen's "국가 선택", with Canada, the United Kingdom or New Zealand chosen. It is in its own section, `[Implemented] ATLAS · country selection · 2026-11-03` ([https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=249-84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=249-84)).
  - Frames, one row per chosen country (1440 × 1000 · 768 × 1024 · 390 × 844):
    - CA: [250:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=250-84) · [250:155](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=250-155) · [250:226](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=250-226)
    - GB: [265:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=265-84) · [265:155](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=265-155) · [265:226](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=265-226)
    - NZ: [266:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=266-84) · [266:155](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=266-155) · [266:226](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=266-226)
  - The chosen country changes the highlighted card, the desk summary and design basis (UK01/UK03/GB-VISIT, NZ01/NZ06/NZ-A16) and the default fictional workplace (런던 히스로 · 가상 심사대, 오클랜드 · 가상 검토실).
  - When this section grew to three rows, the sections below it that this automation made (switch confirmation, outcome review, debrief, case queue) moved down by the same amount.
  - The backdrop is one dim layer; the start screen behind it is omitted.
  - Native radios and select arrows are drawn as vectors, and the dialog carries the `--shadow-3` drop shadow.
- **Country switch confirmation:** the "국가 변경 확인" dialog shown when a desk is left for another country. There are three examples, each with the departing desk dimmed behind the dialog: GB → NZ, CA → GB and NZ → CA.
  - Section: `[Implemented] ATLAS · country switch confirmation · 2026-11-03` ([https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=251-84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=251-84)).
  - Frames, one row per departing desk (1440 × 1000 · 768 × 1024 · 390 × 844 bottom sheet):
    - GB → NZ: [252:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=252-84) · [252:236](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=252-236) · [252:340](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=252-340)
    - CA → GB: [267:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=267-84) · [267:242](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=267-242) · [267:351](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=267-351)
    - NZ → CA: [268:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=268-84) · [268:244](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=268-244) · [268:353](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=268-353)
  - The dialog text is the same for every pair. What differs is the desk behind it, which uses the departing country's mode of the `ATLAS / Country desk` variables.
  - When this section grew to three rows, the sections below it that this automation made (outcome review, debrief, case queue) moved down by the same amount.
- **Outcome review:** the "가상 결과 확인" dialog opened by "가상 결과 검토", for CA, GB and NZ. The CA example is SIM-CA-01 with every review item done, "2차 심사 회부(가상)" chosen and a rationale typed, over the dimmed CA desk.
  - Section: `[Implemented] ATLAS · outcome review · 2026-11-03` ([https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=254-84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=254-84)).
  - Frames, one row per desk (1440 × 1000 · 768 × 1024 · 390 × 844 bottom sheet):
    - CA: [255:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=255-84) · [255:293](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=255-293) · [255:374](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=255-374)
    - GB, SIM-GB-01 with "보완 자료 요청" chosen: [263:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=263-84) · [263:271](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=263-271) · [263:353](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=263-353)
    - NZ, SIM-NZ-01 with "추가 평가 인계(가상)" chosen: [264:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=264-84) · [264:252](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=264-252) · [264:334](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=264-334)
  - The dimmed desk behind each dialog uses that country's variable mode. GB and NZ choose each case's expected outcome.
  - When this section grew to three rows, the debrief and case queue sections below it, both made by this automation, moved down by the same amount.
  - The outcome labels are simulation training labels, not legal dispositions.
- **Debrief:** the in-desk debrief shown after the outcome is confirmed, for CA, GB and NZ. The CA example is SIM-CA-01 completed with "2차 심사 회부(가상)", the rating "추가 대조 권장 · 45", the route, the evidence-match line, feedback, the typed rationale, and the next-case and replay buttons.
  - Section: `[Implemented] ATLAS · debrief · 2026-11-03` ([https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=256-84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=256-84)).
  - Frames, one row per desk (1440 × 1000 system focus · 768 × 1024 review task · 390 × 844 review task):
    - CA: [257:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=257-84) · [257:276](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=257-276) · [257:349](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=257-349)
    - GB, SIM-GB-01 with "보완 자료 요청": [261:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=261-84) · [261:250](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=261-250) · [261:325](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=261-325)
    - NZ, SIM-NZ-01 with "추가 평가 인계(가상)": [262:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=262-84) · [262:233](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=262-233) · [262:305](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=262-305)
  - GB and NZ use each case's expected outcome, so the evidence-match line reads "근거 일치". Their 1440 frames also show the completed checks in each desk's own form: filled diamonds for GB, and for NZ the board's top bars plus a phase line that reads "완료" (complete) at every step.
  - At 1440 the debrief sits in the scrolling assessment zone and is clipped there, the same as at runtime. At 768 and 390 the review task is scrolled to the debrief.
  - The score of 45 in every desk is the real result of the short path used for the capture, and the rating and outcome are simulation training labels, not legal dispositions.
- **Case queue** (moved below the debrief section when that section grew): the "사건 대기열" list in the person zone, right after "다음 사건" (next case), for CA, GB and NZ. In CA, SIM-CA-01 is "완료 · 45", SIM-CA-02 is current and "진행 중" (in progress), and the rest are "대기" (queued). The progress line reads "1/12 건 완료 · 평균 45 · 근거 일치 1/1".
  - Section: `[Implemented] ATLAS · case queue · 2026-11-03` ([https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=258-84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=258-84)).
  - Frames, one row per desk (1440 × 1000 system focus · 768 × 1024 passenger task · 390 × 844 passenger task):
    - CA: [258:85](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=258-85) · [258:269](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=258-269) · [258:383](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=258-383)
    - GB: [259:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=259-84) · [259:264](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=259-264) · [259:378](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=259-378)
    - NZ: [260:84](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=260-84) · [260:245](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=260-245) · [260:359](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=260-359)
  - GB and NZ show the same moment: the first case finished with its expected outcome, then "다음 사건". Each frame uses its country's variable mode, and the GB task-rail nodes are rotated vector diamonds.
  - The person zone is scrolled to the queue. The current case uses the shared accent-soft selection, not a desk colour, and the queue is a list of buttons, not a ranking.
- **Existing frames were not touched.**

## 12. 상태 표시 통합 — 코드 → Figma 동기화 (2026-11-05)

코드가 먼저 바뀌었다(브랜치 `feat/status-display-consolidation`, PR #41 후속). 바뀐 것은 표시층뿐이며
토큰·컴포넌트 구조는 그대로다. 감사 전문과 캡처는 `docs/audit/status-consolidation-2026-11/README.md`.

- **동기화 대상 (코드 변경)**: ① 결정 패널 힌트 `#actionHint` — 단계 재진술("일반심사 중" 등)을 제거하고
  결정 가능 상태·다음 행동 전용 문구로 교체. ② 상단 근무조 `#shiftLabel` — "제N근무조 · 기초 심사/재심·목적
  확인/특수사건" → "제N근무조". ③ 절차 화면 대상자 카드의 단계 태그(`.proc-tag.accent`) 삭제.
  ④ 판단 패널 확인 현황 힌트에서 핵심 단서 카운트 제거(단서 보드 헤드와 중복).
  ⑤ 단서 카드를 판단 패널·절차 화면 공용 렌더러 `clueCardsHTML()`로 통합(최대 4장).
  stepper·단계 칩·감찰 표시는 뷰포트 상호배타로 유지(감사표 참조).
- **완료 · 섹션(06 — Desktop)**: `[Implemented] Status display consolidation · 2026-11-05`
  ([269:2247](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=269-2247)) — 통합 내역 주석과
  실제 크기 프레임 4개: 인터뷰 1440 ([269:2249](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=269-2249)) ·
  판단 1440 ([269:2251](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=269-2251)) ·
  판단 1024 ([269:2253](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=269-2253)) ·
  인터뷰 390 ([269:2255](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=269-2255)).
  자동화가 만든 새 노드만 추가했고 기존 프레임·컴포넌트·변수는 수정하지 않았다.
- **미완료 · 이미지**: 프레임은 실제 크기의 빈 프레임 + source-note(저장소 경로) 상태다. `upload_assets`
  POST가 200과 imageHash를 반환했지만 파일 안에서 그 해시로 이미지를 조회할 수 없어(`getImageByHash` null)
  채움이 닿지 않았다 — §10과 같은 방식으로 남긴다. 원본: `docs/audit/status-consolidation-2026-11/*.png`
  (로컬 dist 빌드 캡처 12장: KR 인터뷰·판단 · Atlas CA 데스크 × 4뷰포트).

## 13. Demo readiness · 인터뷰 기록 우선 — 코드 → Figma 동기화 (2026-11-12)

- **완료 · 섹션(06 — Desktop)**: `[Implemented] Demo readiness · 인터뷰 기록 우선 · 2026-11-12` (`283:2247`,
  [링크](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=283-2247)). 자동화가 만든 노드만 들어 있다.
- 이전(main `9b4d97b`)·이후 캡처 4쌍: 첫 심사 작업대 1024×768, 시작 화면 1440×900, 승객 390×844, 인터뷰 390×844.
  프레임은 실제 크기, 이미지 채우기(로컬 dist 빌드 · Playwright Chromium).
- 변수·텍스트 스타일·컴포넌트 변경 없음. 결정 근거: `docs/demo-readiness-2026-11-12.md`.

## 14. v13.0 현직 감사 후속 수정 — 코드 → Figma 동기화 (2026-11-13)

코드가 먼저 바뀌었다(PR #57, main `c582c68`). 근거와 변경 목록은 `RELEASE_NOTES_v13.0.md`, `docs/legal-review.md` "2026-11-13".

- **완료 · 섹션(06 — Desktop)**: `[Implemented] v13.0 현직 감사 후속 수정 · 2026-11-13`
  ([286:2247](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=286-2247)). 자동화가 만든 노드만 들어 있다.
  - 이전(main `f524c37`)·이후(main `c582c68`) 캡처, 실제 크기 프레임에 이미지 채우기 27장:
    시작 화면 1440·1024·768·390 · 작업대 1440·1024 · 승객/자료 과업 768·390 (이전·이후 쌍),
    이후 전용: 첫 심사(시티 라흐마) · 판단 패널 · 입국재심 정밀 면담 · 불허 사유 + 병기 사유 · 불허 통지서 · 송환지시 대상 선택 · 디브리핑(모두 1440).
  - 편집 가능한 컴포넌트 2개(같은 섹션 하단, 변수·텍스트 스타일 바인딩):
    `Procedure / Repatriation addressee (proc-choice)` ([288:2262](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=288-2262)) ↔ `procedure-screen.js repatAddresseeChoices()` · `.proc-choice`,
    `Modal / Additional ground (reason-extra)` ([288:2269](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=288-2269)) ↔ `reports.js showRefusalReasons(extras)` · `.reason-extra`.
    사용 변수: `color/bg/surface`, `color/border/default`, `color/border/strong`, `color/text/primary`, `color/text/muted`, `radius/small`, `radius/medium`, `space/3`. 텍스트 스타일: `type/section`, `type/meta`.
- **변경 없음**: 변수 이름·값(`tokens.css`), 텍스트 스타일, 기존 프레임·컴포넌트·`[Approved]`/`[Implemented]` 섹션.
- **컴포넌트 (사용자 지시로 기존 세트에 합침, 2026-11-13)**: 변형은 추가만 했고 기존 변형·프로퍼티·이름은 그대로다. 각 세트 description 끝에 v13 메모를 덧붙였다.
  - `Assessment/Clue` (18:179) + `Kind=neutral` (291:2309) — 진행 중 단서 보드(`clueCardsHTML`)는 등급 색·핵심 배지 없이 neutral만 쓴다.
  - `Assessment/Basis` (18:160) + `Status=summary, Open=false·true` (291:2312 · 291:2320) — 패널 전체 접기 요약(`details.basis-wrap`, 기본 접힘).
  - `Document/Selector` (17:61) + `State=strip-default · strip-selected · strip-alert` (291:2332 · 291:2335 · 291:2338) — ≥1280 자료 구역 띠(아이콘 없음·같은 폭·줄바꿈).
  - 세트가 없던 3종은 `04 — Components` 맨 아래 `v13 추가 · 2026-11-13` 줄로 옮겼다: `Document/Paper · Passport (v13)` (291:2247 · 생년월일·성별·만료일 행 + ICAO MRZ),
    `Procedure/Choice · Repatriation addressee` (288:2262), `Overlay/Field · Additional ground` (288:2269).
  - v13 섹션(286:2247) 하단에는 위 컴포넌트의 인스턴스만 남아 있다(메인 컴포넌트는 `04 — Components`).
  - 바인딩: Color·Space·Radius 변수, 텍스트 스타일 `type/label`·`type/meta`·`type/control`·`type/code`·`type/section`. 여권 종이 색(`#f6f3ea`·`#1d3752`·`#d5cfbf`)은 `documents.css`도 하드코딩이라 변수가 없다.
  - 새 변형에는 기존 세트의 TEXT 프로퍼티(Title·Text 등)가 아직 연결돼 있지 않다. 인스턴스에서는 텍스트를 직접 바꾼다.
- 이미지 업로드는 작업 환경 네트워크 허용 목록에 `mcp.figma.com`을 추가한 뒤 됐다(§10·§12의 미완료 원인과 같은 호스트).

## 15. 현장감 레이어 — 코드 → Figma 동기화 (2026-11-13)

코드가 먼저 바뀌었다(브랜치 `claude/inad-game-review-upgrade-vw9fjx`, PR #59). 표현 계층만 바뀌었고
토큰 이름·값, 변수, 텍스트 스타일, 컴포넌트 세트는 그대로다.

- **완료 · 섹션(06 — Desktop)**: `[Implemented] 현장감 레이어 · 장면·도착 연출·결정 도장 · 2026-11-13` (`290:2247`,
  [링크](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=290-2247)). 자동화가 만든 노드만 들어 있고
  기존 프레임·컴포넌트·변수는 수정하지 않았다.
- 실제 크기 프레임 10개, 이미지 채우기(파일 안에서 해시 조회·크기 일치 확인). 원본: `docs/audit/atmosphere-2026-11/*.png`
  (로컬 dist 빌드 · Playwright Chromium · 배치 번호 271828).

| 프레임 | 노드 |
|---|---|
| 시작 화면 1440×900 · 1024×768 · 768×1024 · 390×844 | `290:2250` · `290:2252` · `290:2254` · `290:2256` |
| 승객 호출 · 빈 대기선 1440×900 · 1024×768 · 768×1024 · 390×844 | `290:2258` · `290:2260` · `290:2262` · `290:2264` |
| 결정 도장 · 입국 허가 1440×900 | `290:2266` |
| 입국재심 머리 1440×900 | `290:2268` |

- **코드 기준 값** (`src/styles/start.css` · `interview.css` · `modals.css` · `procedures.css`):

| 요소 | 값 |
|---|---|
| 시작 머리 `.start-head` | 최소 높이 216px(뷰포트 높이 860px 이하 168px), 배경 `--chrome`, 장면 `object-position: 50% 58%` |
| 시작 머리 스크림 | `rgba(20, 35, 47, .95)` 아래 → `.70` 위. 제목 `#fff`, 나머지 `#dfe7ec` |
| 부스 배경 `.booth-stage` | `lane.webp`, `50% 30% / cover`. 초상 전환 `--t-slow`(220ms) |
| 결정 도장 `.decision-stamp` | 3px 이중선, 회전 -7°, 불투명도 .9, 등장 `--t-base`(180ms) · 지연 140ms. 허가 `--success-text`, 불허 `--danger-text` |
| 재심 머리(≥1024px · 높이 ≥700px) | 최소 높이 104px, `--chrome-2` 0–30% 불투명 → 62%에서 38% 혼합, 장면 `50% 66%` |

- 고대비 설정(`body.pref-contrast`)은 시작 장면과 재심 머리 장면을 끈다. 동작 줄이기 설정은 초상 전환과 도장 등장을 없앤다.
- **완료 · 컴포넌트(04 — Components)**: `Feedback/DecisionStamp` (`293:96`,
  [링크](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=293-96)) — 변형 `Kind=Admit`(`293:88`) ·
  `Kind=Refuse`(`293:92`). 코드에 있는 두 상태만 만들었다. 색은 `color/status/success-text` · `color/status/danger-text`,
  반경은 `radius/small`, 글자는 `type/title` · `type/code`에 바인딩했다. 새 변수·스타일은 만들지 않았고 기존 세트는
  수정하지 않았다. 렌더러: `src/js/ui/views/reports.js showDoc({ stamp })` · `src/styles/modals.css .decision-stamp`.
- **코드와 다른 점(컴포넌트)**: CSS는 `3px double` 테두리(Figma는 1px 선 두 겹), 제목 굵기 800 · 자간 .12em,
  영문 줄 10.5px 굵기 700 · 자간 .1em(Figma는 스타일 값 그대로). -7° 회전과 등장 효과는 화면에서만 적용되며
  컴포넌트 설명에 적어 두었다. `코드 매핑` 표(`39:131`)는 기존 노드라 건드리지 않았다.

## 16. 서류 사진 · 증명사진 규격 — 코드 → Figma 동기화 (2026-11-13)

코드가 먼저 바뀌었다(브랜치 `claude/inad-game-review-upgrade-vw9fjx`, PR #61). 표현 계층만 바뀌었고
토큰 이름·값, 변수, 텍스트 스타일, 컴포넌트 세트는 그대로다.

- **완료 · 섹션(06 — Desktop)**: `[Implemented] 서류 사진 · 증명사진 규격 · 2026-11-13` (`300:2348`,
  [링크](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=300-2348)). 자동화가 만든 노드만 들어 있다.
- 실제 크기 프레임 5개, 이미지 채우기(파일 안에서 해시 조회·크기 일치 확인): 여권 1440×900 `300:2351` ·
  생체정보 대조 쌍 1440×900 `300:2353` · 여권 1024×768 `300:2355` · 768×1024 `300:2357` · 390×844 `300:2359`.
  원본: `docs/audit/document-photo-2026-11/*.png` (로컬 dist 빌드 · Playwright Chromium · 첫 심사 사건).
- **코드 기준 값**: 확대 1.25~1.6배(눈 사이 간격을 프레임 폭의 0.33으로), 눈높이 프레임 높이의 0.42, 이동은 프레임이
  항상 채워지도록 제한(`src/js/services/portraits.js documentPhotoFrame`). 인쇄 톤 `saturate(.3) contrast(1.1)`
  (`src/styles/documents.css .doc-photo`). 프레임 크기는 기존 값 그대로(여권 96×118, 신분증 84×104, 대조 쌍 56×68, 감식 80×96).
- **미완료**: `Document/*` 컴포넌트 세트에는 반영하지 않았다(기존 세트는 읽기 전용).

## 17. 시작 화면 · 진행 순서 — 코드 → Figma 동기화 (2026-11-13)

코드가 먼저 바뀌었다(브랜치 `claude/inad-game-review-upgrade-vw9fjx`). 토큰 이름·값, 변수, 텍스트 스타일, 컴포넌트 세트는 그대로다.

- **완료 · 섹션(06 — Desktop)**: `[Implemented] 시작 화면 · 진행 순서 · 2026-11-13` (`301:2348`,
  [링크](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=301-2348)). 자동화가 만든 노드만 들어 있다.
- 실제 크기 프레임 7개, 이미지 채우기(파일 안에서 해시 조회·크기 일치 확인). 원본: `docs/audit/start-flow-2026-11/*.png`
  (로컬 dist 빌드 · Playwright Chromium · 배치 번호 271828).

| 프레임 | 노드 |
|---|---|
| 처음 온 플레이어 1440×900 · 1024×768 · 768×1024 · 390×844 | `301:2351` · `301:2353` · `301:2355` · `301:2357` |
| 첫 심사 완료 뒤 390×844 · 1440×900 | `301:2359` · `301:2361` |
| 더 보기 펼침 1440×900 | `301:2363` |

- **코드 기준 값** (`src/styles/start.css`):

| 요소 | 값 |
|---|---|
| 단계 `.start-step` | 2열(유동 · 176px), 간격 12px, 안쪽 여백 10px 14px, 테두리 `--border`, 반경 `--r-1`. 767px 이하 1열 |
| 다음 단계 `[data-state="next"]` | 배경·테두리 `--booth`, 안쪽 여백 16px 20px, 제목 16px, 버튼 48px(767px 이하 56px) · 16px/800 · `--booth-text` 바탕 |
| 그 밖의 단계 버튼 | 44px(767px 이하 52px), `--fs-compact`/700, 테두리 `--border-strong` |
| 번호 `.start-step-no` | 24px 원, 모노 `--fs-label`/700 |
| 처음 온 플레이어 카드 | 폭 최대 720px, 옆 열 숨김([더 보기]를 열면 960px · 옆 열 표시) |
| 언어 버튼 `.start-lang` | 머리 오른쪽 위, 44px, 첫 줄(`.startmark`) 오른쪽 여백 112px |

- **미완료**: `08 — Mobile`·`11 — Prototype`의 시작 프레임과 컴포넌트 세트에는 반영하지 않았다(기존 섹션은 읽기 전용).


## 18. 근거 대조와 회고 (2026-12-13)

참조한 기존 프레임은 [데스크톱](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=25-4), [태블릿](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=27-4), [휴대폰](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=28-4)이다. 외부 전송 자동 승인 검토에서 실행 화면 업로드가 거절돼 Figma 원본은 갱신하지 않았다. 이 변경의 비교 기준은 [브라우저 캡처](audit/evidence-desk-2026-12/README.md)다.

- 1440×1000에서 좌측의 어두운 대기 공간과 밝은 기록 영역을 구분하고 여권·숙박 문서에 각각 발급 성격을 드러내는 지면을 사용한다. 서류 사진과 대기 인물의 원본은 유지한다.
- 1024px 이상에서 문서 곁에 결과가 열리면 인터뷰 상단은 상태와 다시 읽기 위주로 줄인다. 문서를 바꾸면 전체 결과를 다시 표시한다. 390×844에서는 기존 단일 DOM 과업 전환을 사용한다.
- 진술과 인용문은 본문 크기를 따르며 대조·닫기에는 기존 size-touch 값 44px을 쓴다. 대조 결과의 상태 텍스트, 출처와 근거가 색상 없이도 읽혀야 한다. 토큰 파일과 서류 사진용 원본은 변경하지 않았다.

### 2026-12-13 · 열두 번의 도착 검토판

[코드 기반 4개 크기와 회고](audit/arrivals-2026-12/README.md). [시작](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=25-4), [심사](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=27-4), [작은 화면](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8?node-id=28-4) 검토 대상으로 기록한다. 공항 배경과 첫 심사 CTA, 사건집 명단·쟁점 선택, 대조 기록의 인용·보류, 창구 일지를 추가했다. 기존 chrome, document, accent, surface 계열을 사용하며 tokens.css 변경은 없다. 이전의 외부 업로드 자동 승인 거절에 따라 Figma 동기화 및 Variables 일치 확인은 보류했다.

### 2026-12-13 · 모바일 인터뷰

[같은 사건의 전후 화면과 조작 기록](audit/mobile-counter-2026-12/README.md). 작은 작업대에서 언어와 도움을 한 줄에 두고, 기록 아래에 크기를 조절할 수 있는 질문 목록과 입력창을 둔다. 가로 배치는 너비 600px 이상에서만 쓴다. 자료에서는 선택한 진술을 펼쳐 읽고 회고에서는 처리 요약을 두 열로 표시한다. 코드와 실행 캡처를 기준으로 검토했으며 Figma에는 반영하지 않았다.
