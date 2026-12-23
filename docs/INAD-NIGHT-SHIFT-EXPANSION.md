# INAD Night Shift — 7일 캠페인 확장 작업 기록

이 문서만 읽고 작업을 이어갈 수 있게 유지한다. 스포일러가 들어 있다.

- 기준 커밋: `067b0041c038eb7b16d37eab0c197bb5f4a375cb` (PR #65 리부트 + PR #66 모바일·CCTV)
- 작업 브랜치: `claude/practical-babbage-4rsfzi`
- 원칙: `legacy/v6.1`과 v13은 건드리지 않는다. `dist/`와 루트 `index.html`은 생성 파일이다. main 병합·운영 배포는 사용자의 별도 지시를 기다린다.

## 구조

| 파일 | 하는 일 |
| --- | --- |
| `src/night/lines.js` | 두 언어 문장 도우미(`line q doc match when deed`) |
| `src/night/cases.js` | 1일차 여섯 사건과 `firstNight` |
| `src/night/cases/night2~7.js` | 2~7일차. 밤마다 별도 파일로 늦게 불러온다 |
| `src/night/cases/records.js` | 6·7일차가 플레이어의 실제 기록을 인용하는 도우미 |
| `src/night/engines/conditions.js` | 조건 언어(`증거`, `a+b`, `@플래그`, `=처분`, `>좌석`, `^사건=처분`) |
| `src/night/engines/entity-rules.js` | 명단 행의 종류별 결과(통과·불허·격리) |
| `src/night/engines/shift.js` | 하룻밤 상태 전이. 이벤트 재생으로 복원 |
| `src/night/engines/campaign.js` | 밤 사이의 기록, 저장 형태, 결말 판정 |
| `tests/night/helpers/check-night.js` | 사건 정의 검증기 |
| `tests/night/helpers/players.js` | 자동 심사관(전략 시뮬레이션) |

## 저장

- `inad-night-ep1-v1`, `inad-night-options-v1`: 그대로. 단편 플레이가 계속 쓴다.
- `inad-night-campaign-v1`: `{version, content, level, nights:[{day,level,events,out:{flags,past}}], run:{day,level,events}|null, endings, trials}`
- 지난 밤의 결과(`out`)는 확정값이다. 이어하기는 오늘 밤의 이벤트만 재생한다.
