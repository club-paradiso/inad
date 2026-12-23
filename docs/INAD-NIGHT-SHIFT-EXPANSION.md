# INAD Night Shift — 7일 캠페인 확장 작업 기록

이 문서만 읽고 작업을 이어갈 수 있게 유지한다. 스포일러가 들어 있다.

- 기준 커밋: `067b0041c038eb7b16d37eab0c197bb5f4a375cb` (PR #65 리부트 + PR #66 모바일·CCTV)
- 작업 브랜치: `claude/practical-babbage-4rsfzi`
- 목표: 기존 6건을 1일차로 살리고, 7일 48건 캠페인·난이도 3단계·전화·대조표·여섯 결말을 실제로 플레이할 수 있게 만든다.
- 원칙: `legacy/v6.1`과 v13은 건드리지 않는다. `dist/`와 루트 `index.html`은 생성 파일이다. **main 병합과 운영 배포는 사용자의 별도 지시를 기다린다.**

## 단계

| 단계 | 상태 |
|---|---|
|0 분석|끝|
|1 엔진(사건 수 고정 제거, 조건 언어, 검증기, 캠페인 저장)|끝|
|2 화면과 난이도|끝|
|3~5 사건 48건과 결말 6개|끝. 전체 목록은 [사건표](night/CASES.md)|
|6 공포 연출과 원화|연출 끝. 원화는 아래 “자산”|
|7 다시 하기와 균형|끝(자동 심사관 기준). 사람 플레이테스트는 하지 않았다|
|8 QA·PR|아래 “검증”|

## 구조

| 파일 | 하는 일 |
| --- | --- |
| `src/night/lines.js` | 두 언어 문장 도우미(`line q doc match when deed`) |
| `src/night/cases.js` | 1일차 여섯 사건. 단편과 캠페인이 같이 쓴다 |
| `src/night/cases/night1.js` | 1일차의 캠페인 전용 추가분(전화, 근무 전후 글) |
| `src/night/cases/night2~7.js` | 2~7일차. 밤마다 별도 해시 파일로 늦게 불러온다 |
| `src/night/cases/records.js` | 6·7일차가 플레이어의 실제 기록을 인용하는 도우미 |
| `src/night/cases/archive.js` | 근무 기록 화면의 존재·결말 이름. 만난 것만 보인다 |
| `src/night/engines/conditions.js` | 조건 언어(`증거`, `a+b`, `@플래그`, `=처분`, `>좌석`, `^사건=처분`) |
| `src/night/engines/entity-rules.js` | 명단 행의 종류별 결과(통과·불허·격리) |
| `src/night/engines/shift.js` | 하룻밤 상태 전이. 이벤트 재생으로 복원 |
| `src/night/engines/campaign.js` | 밤 사이의 기록, 저장 형태, 결말 판정 |
| `src/night/services/saves.js` | 덮어쓰기를 막는 저장 칸 |
| `src/night/services/nights.js` | 밤별 파일 불러오기와 재시도 |
| `src/night/game.js` | 명령 → 상태 → 저장 → 화면 |
| `src/night/ui/*.js` | 화면. `week.js`만 캠페인에서 늦게 받는다 |
| `scripts/night-build.js` | `app` `style` `night-week` `night-1~7` `night-archive` 해시 파일 |
| `scripts/night-cases.js` | 사건표 생성. `--check`가 낡은 표를 잡는다 |
| `tests/night/helpers/check-night.js` | 사건 정의 검증기 |
| `tests/night/helpers/players.js` | 자동 심사관(전략 시뮬레이션) |
| `tests/night/helpers/drive.js` | 실제 화면에서 단추만 눌러 플레이하는 구동기 |

새 사건을 넣을 때는 해당 밤 파일의 `roster`에 사건을 추가하고 `npm run test:unit` → `node scripts/night-cases.js` 순서로 돌린다. 엔진이나 화면은 고치지 않는다.

## 저장

- `inad-night-ep1-v1`, `inad-night-options-v1`: 형태 그대로. 단편 플레이가 계속 쓴다. 설정에는 새 항목(난이도, 공포 연출, 음량, 자막, 고대비, 큰 글자)이 덧붙는다.
- `inad-night-campaign-v1`: `{version, content, level, nights:[{day,level,events,out:{flags,past}}], run:{day,level,events}|null, endings, trials}`
- `inad-night-campaign-v1-before-retry`: 밤을 다시 하기 직전의 사본. 근무 기록에서 되돌린다.
- 지난 밤의 결과(`out`)는 확정값이다. 이어하기는 오늘 밤의 이벤트만 재생한다.
- 단편을 끝낸 기록은 본인이 고르면 1일차로 옮긴다. 다시 재생해서 확인되는 것만 옮기고 단편 저장은 그대로 둔다.
- 손상·미래 버전·다른 탭이 바꾼 기록은 덮어쓰지 않고, 저장되지 않는다고 알린 채 계속 플레이한다.

## 존재 12종

빈자리 동반자, 귀환자, 마중객, 지연 도착자, 방송실의 아이, 퇴근하지 못한 심사관, 모방체, 수하물 기생체, 탈피체, 군체, 반사면 포식자, 인영 복제체. 나오는 사건은 `src/night/cases/archive.js`, 행동과 해법은 [사건표](night/CASES.md), 결말 조건은 [제작 노트](night/DESIGN.md).

## 자산

- 기존 원화(1일차 여섯 명, 입국장, 출구, 아침, 도구)는 그대로 쓴다.
- **임시 자산**: 2~7일차 인물은 지금 `src/night/ui/week.js`의 SVG 실루엣(`looks`)이다. `src/night/art/cast/<id>.webp`(위 칸 기본, 아래 칸 자세)를 넣고 `cast.drawn`에 id를 더하면 원화로 바뀐다. 파일이 없거나 늦어도 실루엣이 남아 진행은 막히지 않는다.
- 움직이는 짐(`bag` `cart` 등)과 결말 배경은 SVG와 기존 원화의 색 보정이다.
- 새 소리(전화벨, 회선음, 끊는 소리, 노크, 형광등)는 `ui/sound.js`에서 합성한다. 외부 음원은 없다.

## 검증

로컬 Linux, Node 22, Playwright 1.63 Chromium에서 자동 조작으로 확인했다. **사람 플레이테스트와 실물 휴대폰 확인은 하지 않았다.** WebKit·Firefox는 로컬에 없어 CI에서 돌린다.

| 검사 | 명령 | 결과 |
|---|---|---|
|문법·경계|`npm run lint`|통과|
|단위|`npm run test:unit`|455 통과|
|배포 무결성|`npm run test:integrity`|11 통과|
|브라우저(배포본)|`npm run test:e2e`|64개 전부 통과|
|브라우저(소스)|`INAD_TARGET=src npm run test:e2e`|64 통과|

`all seven nights` 시험은 빈 저장에서 시작해 화면의 단추만 눌러 48건을 끝까지 심사한다. 매일 밤 세 번째 도장 직후 새로고침한다. 무작위 심사관 300주 시뮬레이션에서 막히는 경우는 없었다.

### 성능(중앙값 5회, 390×844, CPU 4배 감속)

| | 확장 전 `067b004` | 지금 |
|---|---|---|
|첫 다운로드|779,029바이트|814,374바이트|
|첫 화면 표시|348ms|412ms|
|12번 조작 중 배경 재생성|1회|1회|
|조작 → 다음 화면 중앙값|45ms|48ms(단편) · 53ms(캠페인)|

## 고친 문제

- 7일차 마지막 대조표가 A/B를 이름에 붙여 일지와 행이 맞지 않았다 → 승객 한 줄에 두 목소리를 함께 적는다.
- 영어 화면에서 다섯 탭의 글자가 잘렸다 → 글자 길이만큼 폭을 준다.
- 마지막 결말 화면이 결말 전용 배치를 받지 못했다.

## 남은 일

1. 2~7일차 인물 원화와 결말 그림
2. 사람 플레이테스트([관찰 가이드](night/PLAYTEST.md)). 플레이 시간 100~150분은 목표치이며 측정하지 않았다
3. 병합·배포(사용자 지시 뒤)
