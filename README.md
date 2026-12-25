# INAD — NIGHT SHIFT

**일곱 밤, 마흔여덟 명**

어제 내가 입국시킨 사람이 오늘 내 도장을 들고 출근했다.

2008년 11월 10일, 해진국제공항 06번 창구를 맡는다. 여권을 판독기에 올리면 지문과 얼굴이 저절로 등록된다. 화면에 뜬 여권, 사진, 승인 명단을 보고 도장을 찍는다. 도장을 찍는 순간 승인 명단에 있는 전원에게 문이 열린다. 질문은 필요할 때만 한다. 이상하면 자료와 보안 카메라를 열고, 두 기록을 나란히 놓고 대조한다. 오늘 내린 처분은 내일 창구로 돌아온다. 근무 지침은 책 아이콘에서 언제든 다시 볼 수 있다.

- **첫 근무 시작**: 7일 48건 캠페인. 밤마다 저장되고, 새로고침해도 하던 심사로 돌아온다.
- **단편 플레이**: 1일차 여섯 건만으로 끝나는 짧은 이야기. 결말 셋. 끝낸 뒤 그 기록으로 2일차를 시작할 수도 있다.
- **난이도**: 첫 근무(안내 있음) · 야간근무(근거 인용) · 심야 당직(두 출처, 제한된 조회와 인계차). 근무 중에 바꾸면 다음 승객부터 적용된다.
- **공포 연출**은 난이도와 따로 고른다. 음량, 소리 자막, 동작 줄이기, 고대비, 큰 글자도 설정에 있다.

![06번 창구에서 시작하는 야간근무](docs/night/screens/1440-title.webp)

![2일차, 짐을 찾지 못한 승객](docs/night/screens/week-1440-bag.webp)

## 시작

Node.js 20 이상과 npm으로 저장소 루트에서 실행한다. 첫 화면은 [http://127.0.0.1:4175/](http://127.0.0.1:4175/)에 있다.

```sh
npm ci
npm run dev
```

- 한국어가 기본이다. 우측 상단 설정에서 언어, 소리, 동작 줄이기를 바꿀 수 있다. 키보드에서는 Tab으로 이동하고 Enter 또는 Space로 고른다. Esc로 설정을 열고 대화창을 닫는다.
- 새로운 진행은 이 브라우저와 주소에만 저장한다. 새로고침하면 확인한 진술과 기록, 확정한 결정까지 복원한다. 도장 확정 전의 임시 선택은 다시 한다. 사건 연습은 본편의 일지를 덮어쓰지 않는다.
- 실제 기관·인물과 무관한 창작 게임이다. 외부 API, 카메라, 마이크, 회원 가입이 필요 없다.

## 개발과 검증

기본 경로 `/`는 `src/night/` 한 작품만 연다. `npm run build`가 `dist/`와 루트의 `index.html` 미러를 생성한다. 소스는 `src/night/` 아래에 있고, 구조와 저장 형태는 [확장 작업 기록](docs/INAD-NIGHT-SHIFT-EXPANSION.md)에 정리했다. 사건 자료는 `cases.js`와 `cases/night2~7.js`이며 밤마다 별도 파일로 받는다. 릴리스 파일은 `node scripts/static-server.js dist 4173`로 별도 확인할 수 있다.

```sh
npx playwright install chromium firefox webkit
npm run qa
INAD_BROWSER=firefox INAD_PORT=4383 npm run test:e2e
INAD_BROWSER=webkit INAD_PORT=4381 npm run test:e2e
```

- [첫 근무 관찰 가이드](docs/night/PLAYTEST.md)와 [10인 관찰표](docs/night/OBSERVATIONS.csv)
- [확인한 환경, 오류 수정, 플레이 화면](docs/night/QA.md)에는 일부 장면이 공개된다.
- [사건표 48건](docs/night/CASES.md)과 [결말 조건·설계 원칙](docs/night/DESIGN.md)은 스포일러를 포함한다. 사건표는 `node scripts/night-cases.js`가 만든다.

## 원작 보존

작업 브랜치는 `codex/inad-night-shift-reboot`다. 원작을 비교할 때는 현재 작업 파일을 바꾸지 않고 별도 디렉터리로 체크아웃한다.

```sh
git worktree add --detach ../inad-v13 42b2f196e9ad7eeba871799bf1c76fdfd6e78914
```

변경 브랜치에서 기존 검사만 재현하려면 별도 작업 사본에서 `npm run build:v13`, `npm run test:v13:integrity`, `npm run test:v13:e2e`를 차례대로 실행한다. 빌드 결과가 같은 위치를 쓰므로 이후 `npm run build`로 야간근무를 다시 생성한다. 구형 저장 키, `legacy/v6.1/`, 구형 엔진과 법률 기준의 버전 번호는 보존한다.

<details>
<summary>아카이브 · 아래 설명, 주소와 명령은 리부트 전 v13 문서에 해당한다.</summary>

# INAD — 입국심사관 시뮬레이션 (v13.0)

Fictional immigration-inspection simulation (Korean UI with a selectable English UI, vanilla HTML/CSS/JS, modular static web application). One DOM adapts from 320px phones to 1440px+ workstations (승객 · 인터뷰 · 자료 · 판단 task navigation on phones, workspace + inspector on tablets, three-zone desk on desktop).
[Production](https://inad-gray.vercel.app) · [대조와 인계 개편, 검토 방법과 전후 화면](docs/audit/evidence-desk-2026-12/README.md) · [열두 번의 도착과 창구 일지](docs/audit/arrivals-2026-12/README.md)

The Vercel production alias pointed to main at cdfc9bce on 2026-12-13 KST. A Cloudflare Worker and matching static headers are also configured in this repository. Check the host's active revision before comparing a preview with production.

To play locally, run `npm ci`, `npm run build`, then `node scripts/static-server.js dist 4173`. Open http://127.0.0.1:4173/ and select the first inspection. No model or flight-data key is needed.

**v10 Live Interview & Statement Lock (Next-Generation Rebuild):** talk to the passenger by typing, push-to-talk or suggestions; capture statements and cross-examine them against documents and system records with Statement Lock (진술 대조); the
deterministic engines still decide every fact and verdict. Start screen → 인터뷰 시작. Docs: `docs/next-product-audit.md`, `docs/v11-playtest-guide.md`, `docs/v10-product-vision.md`,
`docs/v10-live-interview-spec.md`, `docs/v10-ai-architecture.md`, `docs/v10-avatar-system.md`, `docs/v10-privacy.md`,
`docs/v10-art-direction.md`, `docs/v10-qa.md`. Optional model: set `INAD_LLM_BASE_URL`,
`INAD_LLM_MODEL` (and `INAD_LLM_API_KEY`) on the server; `npm run eval:dialogue` evaluates intent routing.

- Source of truth: `src/` · release artifact: `dist/` (modular static web application: `dist/index.html` entrypoint, content-hashed CSS/ESM assets, independent WebP portraits; root `index.html` is the generated entry mirror)
- Docs: `CLAUDE.md` / `AGENTS.md` (working rules), `docs/architecture.md`, `docs/design-system.md`, `docs/design-workflow.md` (Figma ↔ code), `docs/figma-workspace-spec.md`, `docs/legal-baseline.md`, `docs/legal-review.md`, QA `docs/qa-v9.md`, release notes `RELEASE_NOTES_v13.0.md` (current) · `RELEASE_NOTES_v10.0.md` · `RELEASE_NOTES_v9.0.md` · `RELEASE_NOTES_v7.0.md` (v7.0–v7.2)
- Figma: [INAD — Adaptive Workstation Design System](https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8)
- Recovery history: `docs/RECOVERY.md`

```
npm install && npm run build && npm test     # npm run qa = lint + unit + build + integrity + E2E
INAD_TARGET=legacy npm run test:e2e           # v6.1 parity (frozen baseline)
INAD_TARGET=src npm run test:e2e              # native ES modules, no bundle
```
E2E needs a Playwright Chromium: `npx playwright install chromium`, or point `INAD_CHROMIUM_PATH` at an
installed one. `INAD_PORT` picks the port when several checkouts test side by side.

## Live airport workload

`/api/airport-load` can use official public flight-status data to create a bounded gameplay workload snapshot for the selected airport. Configure the server-side environment variable below in Vercel:

```
DATA_GO_KR_SERVICE_KEY=<data.go.kr general authentication key>
```

The credential is read only by the Vercel server function and is never bundled into browser JavaScript. If the key or upstream API is unavailable, the game automatically falls back to its static airport preset. `npm run dev` serves the same function locally at `/api/airport-load` (set the variable in your shell to test live data; E2E always runs without it).

- KAC airports (GMP/PUS/CJU/CJJ/TAE/MWX/YNY): 한국공항공사 실시간 항공기 운항정보 조회_GW, data.go.kr `15158625`
- ICN T2: 인천국제공항공사 여객편 운항현황(다국어), data.go.kr `15095093`
- Live flight data only changes bounded queue/arrival and field-event pressure. It never changes entry requirements, traveler risk, or legal outcomes.
- Airport load targets, difficulty ratings, simulated booths and gameplay multipliers are fictional balancing values, not published staffing/capacity metrics.

</details>
