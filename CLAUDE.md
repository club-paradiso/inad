# INAD — 야간근무 작업 규칙

`AGENTS.md`와 `CLAUDE.md`는 같은 내용으로 갱신한다. 이 리부트의 기본 진입점은 `src/night/index.html`이다. 아래 v13 기록 중 원작 전용 화면, 추천 흐름, 부팅, 에셋 구성과 검증 명령은 원작을 별도 점검할 때 사용한다.

- 사건 자료는 두 언어(`[ko, en]`)로 쓴다. 1일차는 `src/night/cases.js`(단편과 공용)와 `cases/night1.js`(캠페인 전용 추가분), 2~7일차는 `cases/night2~7.js`다. 조건은 `engines/conditions.js`의 문자열로만 적고 사건 ID로 분기하지 않는다. 새 사건은 `tests/night/helpers/check-night.js`를 통과해야 한다.
- 창구의 순서는 여권 → 지문·얼굴 자동 등록 → 보고 결정이다. **질문은 선택이다.** 새 사건은 세 난이도에서 질문 없이 피해·침투 없는 처분이 가능해야 하고, 하지 않은 질문을 대사·자료·기록 어디에도 적지 않는다. 창구 자료(첫 대사 `first`, 겉모습 `look`, 기본 질문 답 `basic`, 지문·얼굴 `bio`, 설계 분류 `pace`)는 `cases/desk1~7.js`에 두고 `lines.js`의 `sit()`이 사건에 합친다(2~7일차는 `desk`를 따로 내보내고 `shift.js`의 `register`가 합친다). 판독에 이상이 있어도 근거의 하나일 뿐이다. 이상 종류마다 평범한 승객과 그렇지 않은 승객이 모두 있어야 한다. 명단은 등록이 끝날 때, 자료를 열 때, 인주를 열 때만 늘고, 확정하는 순간에는 늘지 않는다. 기기 이벤트는 `enroll` · `retake` · `ink`다.
- 이력과 결과는 `engines/shift.js`(하룻밤)와 `engines/campaign.js`(밤 사이)의 순수 상태 전이에서만 바뀐다. 도장 직후의 결과(`echo`)와 사건 전말(`story`)은 도장을 찍는 시점에, 질문의 답과 대조 반응은 묻고 맞댄 시점에 두 언어로 확정하고, 일지를 열 때 다시 해석하지 않는다. 행을 골라야 하는 조치와 심야의 마지막 근거는 사건 자료의 `review` · `expertPair`로 적는다. UI(`ui/*.js`, `game.js`)는 플레이어가 확인한 정보만 드러내며 근무 중 정답으로 유도하지 않는다. 난이도(`level` 0·1·2)는 안내·근거 요건·자원만 바꾸고 사건의 진실과 확정된 처분은 바꾸지 않는다. 대사·영상·효과음이 없어도 필수 근거를 텍스트로 확인할 수 있게 한다.
- 저장 키: `inad-night-ep1-v1`(단편)과 `inad-night-options-v1`은 v13과 독립적이며 형태를 유지한다. 7일 캠페인은 `inad-night-campaign-v1`, 다시 하기 전 사본은 `inad-night-campaign-v1-before-retry`다. 미지원 버전, 손상된 기록, 다른 탭이 바꾼 기록은 덮어쓰지 않는다(`services/saves.js`). 끝난 밤의 결과(`out`)는 확정값이고, 진행 중인 밤만 이벤트로 재생한다. 사건 자료를 바꿔 지난 이벤트가 재생되지 않으면 `campaign.js`의 `CONTENT`를 올린다.
- 첫 다운로드(`app.*.js` gzip 35,000바이트, `style.*.css` 12,000바이트, 기본 원화 1,900,000바이트) 한도를 올리지 않는다. 밤별 사건과 캠페인 전용 화면은 `services/nights.js`가 `night-*.js` 해시 파일로 필요할 때 받는다. 결말은 `cases/morning.js`에 따로 두고 7일차 근무 중에 받는다. 캠페인 그림(`art/cast` · `art/scene` · `art/end`)은 지금 승객과 다음 승객 것만 받고, 파일 이름은 사건 자료의 `face`·`thing`·`scene`·`art` 값과 같다. 그림이 없거나 늦어도 `ui/week.js`의 실루엣으로 진행할 수 있어야 한다. 출처는 `docs/night/ART.md`에 적는다.
- 가상 기관, 창작 인물, 로컬 자산, 한국어 기본과 영어 선택, 키보드와 모바일 대응을 유지한다. 게임은 실시간 API, 모델, 카메라와 마이크에 의존하지 않는다.
- `npm run build`는 `scripts/night-build.js`로 CSS·ESM 해시 번들, 원화 및 배경음을 `dist/`에 생성한다. 루트 미러와 빌드 출력을 직접 고치지 않는다. 사건 자료를 바꾸면 `node scripts/night-cases.js`로 사건표를 다시 만든다. 화면을 누르는 시험은 `tests/night/helpers/drive.js`의 `hit`·`ask`로 쓴다(같은 자리에 새로 나타난 단추를 0.3초 안에 누르면 화면이 무시한다). `npm run qa`에 단위·무결성·Playwright 검사가 포함된다. 진행 기록과 남은 일은 `docs/INAD-NIGHT-SHIFT-EXPANSION.md`에 둔다. 원작 전용 검사와 빌드는 README의 원작 보존 부분을 따른다.

---

## v13 아카이브 시작

# INAD — 작업 규칙 (Claude / Codex 공용)

`AGENTS.md`는 이 파일의 사본입니다. 두 파일을 함께 갱신하십시오.

## 프로젝트
대한민국 인천공항 제2여객터미널을 모티브로 한 **가상** 입국심사관 시뮬레이션. 실제 법무부 내부 시스템·비공개 심사기준·규제코드를 재현하지 않습니다.
- 런타임: HTML + CSS + Vanilla JS. 프로덕션 빌드는 단일 HTML 파일 제약을 영구 퇴역시키고, 경량 HTML 진입점(`dist/index.html`), 콘텐츠 해시 기반의 독립 CSS 및 ESM 자바스크립트 번들(`dist/assets/`), 그리고 독립 정적 WebP 초상화 파일들(`dist/assets/portraits/*.webp`)로 구성되는 모듈러 정적 웹 애플리케이션으로 배포됩니다.
- 단일 파일 HTML 배포 제약은 초기 프로토타입 단계의 임시 제약이었으며, 프로덕션 웹 아키텍처 현대화(PR #26)를 통해 공식 퇴역했습니다. 향후 오프라인 지원이 필요한 경우 구식 모놀리식 단일 파일로 회귀하지 않고 PWA / Service Worker 아키텍처를 별도의 제품 의사결정으로 검토·도입합니다(사전 테스트 및 승인 없는 임의 도입 금지).
- 프레임워크·jQuery·Tailwind·외부 CDN·외부 폰트·외부 이미지·외부 오디오 금지. 브라우저의 외부-origin 네트워크 요청 금지. 예외는 둘뿐입니다: `src/js/services/airport-live.js`가 same-origin `/api/airport-load`를 호출하여 공식 공개 운항정보의 요약값을 받는 흐름, 그리고 (v10, 2026-11 NPC Intelligence Layer) `src/js/services/npc-client.js`가 same-origin `/api/npc`에 자유 질문의 분류(열린 질문 ID 하나 또는 null)와 연기 선택(닫힌 열거값)을 요청하는 선택형 흐름. 공공데이터 인증키·추론 서버 설정과 외부 API 호출은 서버 함수(`api/airport-load.js`, `api/npc.js`) 안에서만 처리합니다. 배포 대상은 Cloudflare Workers이며 `worker/index.js`가 두 함수를 어댑터(`worker/node-compat.js`)로 호출합니다(Vercel 배포는 컷오버 후 롤백용, 절차는 `docs/cloudflare-migration.md`).
- 기본 UI 언어는 한국어이며 사용자가 선택할 수 있는 영어 UI 모드를 제공합니다. UI 로컬라이제이션은 `src/js/services/i18n.js`에서 관리하고 선택 언어는 `inad-locale`에 저장합니다. 인터뷰 언어 선택과 UI 언어 선택은 별개입니다.
- 소스 오브 트루스는 `src/`. `dist/` 및 루트 `index.html`은 **생성 파일**이며 직접 편집 금지 (`npm run build`).
- v6.1 원본(프로덕션에서 복구)은 `legacy/v6.1/`에 동결. 참조용이며 수정 금지.

## 아키텍처 원칙
- `src/data/*` 데이터 → `src/js/engines/*` 규칙/상태 변경 → `src/js/ui/*` 렌더링 → `src/js/app.js` 흐름 연결.
- 엔진은 DOM에 접근하지 않습니다(`npm run lint`가 검사). UI는 상태를 직접 변경하지 않고 엔진 함수를 호출합니다.
- 상태 트리는 `src/js/state.js` 하나(`state`, `session`, `preferences`). 전역 변수 추가 금지.
- 엔진 → UI 통지는 `src/js/services/bus.js` 이벤트(`changed`, `log`, `ops`, `airportLive`, `behavior`, `fieldEvent`, `persistence`, `campaign`, `procedure:close`, `toast`, `announce`, `sound`, `pulse`).
- 저장 스키마: `inad-meta-v54`(v2), `inad-progress-v54`(v1), `inad-campaign-v58`(v1), 번들 `INAD_SAVE_BUNDLE` schema 1. 설정 키 `inad-first-case`(첫 심사를 끝냈다는 표식, 값 `1`)는 `PREFERENCE_EXTRA_KEYS`에 들어 번들·초기화와 함께 움직인다. 변경 시 `save-engine.js`의 migrate 함수에 마이그레이션을 추가하고 키 이름은 유지.
- 해외 사건(v11): 저장 키 `inad-atlas-v1`(payload v2, v1은 `atlas-engine.js migrateAtlasSave`로 명시적 이전). 사건은 `src/data/atlas/<ca|gb|nz>.js`에 선언형으로 작성하고 `engines/atlas-scenario-schema.js`가 검증·도달성 검사·동결한다(`docs/v11/SCENARIO_SCHEMA.md`, `node scripts/validate-atlas.js`). 사건 ID 분기 금지 — 호출·질문 선행조건·보완 요청·디브리핑은 모두 데이터로 정의한다. 국가별 사건 라이브러리는 빌드에서 별도 해시 파일로 분리되어 필요 시 로드된다.
- 해외 자유 입력 질문: 모든 질문 경로(직접 입력·확인·선택지·목록)는 `atlas-engine.js submitAtlasUtterance()` 하나를 거치고, 기록되는 답은 사건의 정규 답변뿐이다. 해석(`engines/atlas-intent.js`, 어휘 `src/data/atlas-dialogue-lexicon.js`)은 결정적이며 현재 물을 수 있는 질문만 후보로 삼아 잠긴 후속 질문을 드러내지 않는다. 단어 겹침 없이 개념만 맞으면 확인을 거친다. 입력 원문은 저장하지 않는다. 해외 음성 질문(`src/js/ui/atlas-voice.js`)은 한국 v10과 같은 원칙을 따른다: 마이크 기본 꺼짐, 공용 동의 설정 `inad-voice`(기기 내 처리 우선, 브라우저 인식은 명시적 허용), 인식된 문장은 입력칸에만 채워지고 플레이어가 확인 후 [질문]을 눌러야 하며, 음성은 녹음·저장·전송하지 않고 사건 전환·다시 하기·국가 전환 시 즉시 중단한다. 해외 답변 음성 읽기는 공용 설정 `inad-tts`(기본 꺼짐)를 따르고, 사건의 정규 답변과 첫 진술만 인터뷰 언어로 읽으며 자막·기록은 항상 표시한다. 마이크가 켜지기 전과 사건 전환·대화상자·국가 전환 시 읽기를 멈춘다. `tests/dialogue/atlas-utterances.fixture.js`는 개발 세트, `atlas-utterances-heldout2.fixture.js`는 보류 세트이므로 보류 세트로 어휘·임계값을 튜닝하지 않는다.
- 해외 결과 `complete/evidence/review`는 SIMULATION_RULE 훈련 라벨이며 법적 처분이 아니다. 근거와 맞지 않는 결론은 점수가 45로 제한된다.
- 해외 검토 과업 3개(신원·자료 대조·인계)는 수동 확인 버튼 없이 수행한 작업에서 파생된다(`atlas-engine.js atlasTaskState`: 연결 문서 검토(열면 자동 기록) + 대조는 질문 또는 기록 대조, 인계는 연결 문서 검토). 메모·판단 근거 입력은 선택 사항이며 어떤 확인이나 완료도 막지 않는다. 해외 사건 완료는 승객 호출 + 결과 선택만으로 가능하고, 확인하지 않은 부분은 디브리프 점수·피드백으로 반영된다. 저장되는 `tasks` 목록의 의미는 유지되며 완료된 사건은 저장된 값을 그대로 쓴다.
- 공개 계층(v12): 작업대의 판단 패널·법적 근거 패널·재심 인계 사유는 심사관이 실제로 확인한 것만 보여 준다(`engines/disclosure.js`: 질문 분류·조회 종류·서류 종류로 행을 열며 사건 ID 분기 금지). 확인 전 행은 "미확인"이고, 신원 행만 판독·생체 대조 결과로 처음부터 보인다. 절차 노드(난민·사범조사·송환)는 그 절차가 시작된 뒤에만 나타나고, 단서 보드는 모든 승객에게 같으며 총계를 표시하지 않는다. 사건의 전체 평가(`evidence`), 단서 총계, 결말을 암시하는 표기는 디브리프에서만 공개한다. 이 계층은 판정·점수를 바꾸지 않는다(`tests/unit/disclosure.test.js`).
- 생성 승객 사연(v13): 생성 승객의 첫 진술·일정·숙소·경비·직업과 "확인하면 해소되는" 이상 유형은 `src/data/passenger-stories.js`에 선언하고 `engines/passenger-story.js`가 자체 시드 스트림으로 적용한다(로스터 스트림을 소비하지 않으며 멱등). 사연은 신고한 입국 근거(관광·상용·재입국)로만 고르고 국적·성별·초상을 읽지 않는다. `required`·`resolution`·`evidence`를 바꾸지 않고, 사연 질문은 선택 사항이다. 이상은 해당 제출 서류의 필드에 적고 단서는 `DOC_<서류>`로 잡히게 한다(INIT 단서로 미리 알리지 않는다). 첫 진술은 승객의 말이어야 하며 사건의 결말을 말하지 않는다. 동행 그룹은 같은 입국 근거의 승객끼리만 묶는다(`tests/unit/passenger-story.test.js`).
- 초회 시작 화면은 첫 심사와 언어 전환을 바로 제공하며, 짧은 근무·정규 근무·오늘의 사건·국가 선택·미션·기록·프로필·설정·시뮬레이션 안내는 접힌 [다른 모드 · 설정 보기](`#startMore`)에 둔다. 첫 심사 완료 표식(`inad-first-case`), 근무기록, 경력, 진행 체크포인트나 캠페인이 있으면 추천 근무를 목록 맨 위에 두고 주요 근무 모드와 미션 요약을 펼쳐 배치한다. `engines/start-flow.js startFlow()`가 추천 단계 하나를 계산하며, 체크포인트가 있으면 이어하기 버튼만 강조한다. 모든 모드는 언제든 시작할 수 있고 규칙·점수·명단은 이 값을 읽지 않는다. E2E 보조 함수 `openGame()`은 [다른 모드 · 설정 보기]를 연다.
- 짧은 근무(v13): 첫 회는 고정 입문 명단(`app.js QUICK_ROSTER`, 안내 모드). 한 번 완료한 뒤에는 `queue-engine.js quickRosterFor(seed)`가 생성 승객 3명 + 저작 사건 3건을 뽑아 표준 규칙으로 진행한다. 진행 체크포인트는 쓰지 않는다.
- 정규 근무 배치(v13): 시작 화면의 배치 6종(`src/data/postings.js`)은 기존 옵션(난이도·시나리오·안내)의 이름 붙은 묶음이다. 배치 고유의 규칙을 만들지 않고 잠그지 않으며, 세부 설정의 옵션과 같은 상태를 가리킨다. 근무 브리핑은 승객 수·근무조·대기·난이도만 먼저 보여 주고 문제 승객 수를 알리는 수치를 싣지 않는다. 결정 데스크의 출입국사범 절차 진입은 재심 인계 뒤에만 보인다(1차 창구는 허가·재심 인계·불허 세 가지, 엔진의 `validateSjpEntry`는 그대로).
- 심사 작업 안내(`engines/inspection-workflow.js`)는 공개된 작업 상태만 사용하고 단서 발견을 다음 단계 조건으로 삼지 않습니다. 미확인 항목의 이동 버튼은 화면·초점만 바꾸며 조회·질문을 실행하지 않습니다. 전산조회 버튼은 이미 얻은 결과를 다시 읽을 때 엔진을 재호출하거나 작업시간을 추가하지 않습니다. 새 조회와 법적 판단 로직은 기존 엔진에 둡니다. 디자인 결정은 `docs/inspection-workflow-2026-11.md`.
- 현장감 레이어(2026-11): 장면 이미지(`src/assets/scenes/*.webp` — 시작 화면의 입국심사장, 부스 창 너머 빈 대기선, 재심실)와 입국심사장 현장음(`src/assets/audio/hall-ambience.{ogg,m4a}`)은 생성 에셋을 저장소에 넣어 same-origin 정적 파일로만 쓴다(출처·가공 내역 `docs/SOURCE_PROVENANCE.md`, 빌드가 `dist/assets/{scenes,audio}/`로 복사). 외부 origin·네트워크 API를 쓰지 않으며 초기 번들 예산에 들어가지 않는다. 현장음은 근무 중·탭 표시 중·음향 켬일 때만 `<audio>` 루프로 재생하고(`services/audio.js syncAmbience`) 정보를 싣지 않는다. 승객 호출 때 부스에 빈 대기선이 잠깐 보이는 도착 연출(`passenger-stage.js stageArrive`)과 결정 문서의 결정 도장(`reports.js showDoc({ stamp })`)은 표현일 뿐이며 판정·점수·작업시간·기록에 영향을 주지 않는다(`tests/e2e/atmosphere.spec.js`). 장면에는 읽을 수 있는 글자·실제 기관 표장·식별 가능한 인물을 넣지 않는다. 고대비 설정에서는 장면 이미지를 끈다.
- 현장 노트(`src/data/field-notes.js`)는 디브리프 전용 해설이다. 초기 번들에 넣지 않는다: 빌드가 별도 해시 파일(`dist/assets/field-notes.[hash].js`)로 내고 `services/field-notes-loader.js`가 부팅 직후 한 번 받는다. 아직 못 받았으면 디브리프는 노트 없이 열린다. 사건 사실을 추가하지 않고, 공개 조문만 인용하며, 판정·점수 엔진이 읽지 않는다.
- 실시간 공항 운항정보는 운영 시뮬레이션 보조자료입니다. 승객 유입·대기열·현장 이벤트 압박에만 제한적으로 사용하며 법적 입국요건, 위험도, 허가·불허 판정에는 사용 금지. API 실패·키 미설정 시 정적 공항 프리셋으로 fail-safe 합니다.

## v10 인터뷰 원칙 (AI = 배우, 엔진 = 규칙·사실)
- 모든 질문 경로(제안·목록·직접 입력·음성)는 `engines/interview-engine.js submitUtterance()` 하나를 거치며, 증거가 되는 답은 `case-engine ask()`의 정규 답변뿐이다. 입력 방식은 점수·작업시간·판정에 영향 없음(`tests/unit/dialogue.test.js`).
- 모델(`/api/npc`)은 사건의 질문 텍스트만 보고 질문 ID 하나 또는 null만 돌려준다. 대사 생성·사실 추가·답변 열람·상태 변경 금지. 서버·클라이언트 모두 스키마 검증, 실패 시 결정적 경로.
- 승객 대사(`src/data/personas.js`)는 공개 기록(첫 진술·제출서류·이미 얻은 답)에 있는 사실만 말한다(`dialogue-guard.checkLine` 테스트). 선행조건(`requires`) 전에는 `withheld` 대사로 비켜 가며 질문은 열린 채 남는다.
- 제안 질문은 화면에 보이는 정보만 사용(`required`·`resolution`·단서 키·`contradiction` 금지).
- 마이크·TTS 기본 꺼짐, 음성 인식은 기기 내 처리 우선·동의 후 사용, 음성·영상 저장/전송 금지. 카메라는 미구현(원칙: `docs/v10-privacy.md`).
- 아바타 동작·자막·말투는 표현일 뿐 판정 근거가 아니다.
- NPC Intelligence Layer(`docs/npc-intelligence/ADR-004.md`): provider는 서버 환경변수로만 선택(`api/_npc/config.js`), 브라우저가 URL·모델을 보낼 수 없다. 모델 컨텍스트는 `engines/npc-context.js`만 만들고(공개조건 충족 질문만, 답·단서·조회·결론 금지, 전송 전 감사), 출력은 `engines/npc-contract.js` 닫힌 스키마로 재검증한다. 모델 분류·후속질문 해석은 확인 후에만 기록된다. 연기(`npc-acting.js`)·프로필(`src/data/npc-profiles.js`)·메모리(`npc-memory.js`, 질문 ID만, 사건별 휘발)는 판정·점수 엔진이 읽지 않는다. lead-in은 `src/data/npc-leads.js` 승인 목록뿐. 모델 문장 생성·재표현은 금지(Stage 3 `npc-equivalence.js`는 연구용, 미연결). `tests/dialogue/npc-heldout-2026-11.fixture.js`는 보류 세트이므로 튜닝 금지.

## 법률 로직 동결 원칙
- 판정 로직(`legal-engine.js`, `case-engine.js`, `src/data/cases.js`)은 v6.1 동작에 고정. 공개 법령·정부기관 공개자료로 확인되지 않은 변경 금지. 의문점은 `docs/legal-review.md`에 기록.
- 다음 절차를 절대 하나로 합치지 않습니다: 입국심사 · 입국재심 · 입국불허 · 제11조 입국금지 · 난민 회부심사 · 불회부 · 출입국사범 조사 · 긴급체포 · 송환지시 · 출국대기실 · 강제퇴거 · 출국명령. `DEPORT` 같은 포괄 행동 금지.
- 국적은 사증·무사증·K-ETA·전자입국신고 등 입국기반 산정에만 사용. 위험점수·범죄확률로 사용 금지.
- 긴장도·협조도·언어능력·통역 사용·동행 관계는 판정 근거가 아닙니다(`tests/unit/invariants.test.js`가 검사).
- 휴대전화 제출 거부 하나만으로 자동 입국불허 처리 금지. 긴급체포 자동화 금지.
- 병기 사유(`ADDITIONAL_GROUNDS`, 제11조제1항제5호)는 결정 사유를 대체하지 않고, 심사관이 확인한 사실(`knownEvidence`)이 있을 때만 통지서에 적는다. 송환지시는 제76조제1항에 따라 입국편 운수업자에게만 한다.
- 진행 중에는 단서 연결·모순을 시스템이 알리지 않는다(디브리프에서만 설명). 재심 화면의 진술 대조는 나란히 보여 줄 뿐 "변경"을 판정하지 않는다.

## 디자인 시스템 원칙 (v3 · 적응형 워크스테이션)
- 토큰은 `src/styles/tokens.css`의 semantic token만 사용(색상 hex 직접 사용 최소화). 토큰은 Figma Variables와 1:1이며 이름을 바꾸지 않는다.
- 해외 국가별 작업대(v11)는 같은 DOM에서 크롬 색(`--chrome*`)·표식(`--desk`, `--desk-soft`)·전산 초점 배치·과업 표시만 달리한다. 실행·상태 의미색은 국가와 무관하게 같고, 고대비 설정이 국가 크롬보다 우선한다(`tests/e2e/atlas-desks.spec.js`).
- system font만 사용. 모노스페이스는 ID·MRZ·PNR·코드·KPI에만. 10.5px 미만 텍스트 금지.
- 간격 4/8/12/16/24/32, 반경 0/2/4/6(6은 대화상자·시트·절차 화면만), 그림자는 모달·절차화면·호출 카드·PA 배너에만.
- 모션 120~220ms, `prefers-reduced-motion`과 `body.pref-reduce-motion` 존중.
- DOM은 하나. 작업대는 네 구역(`.zone-person · .zone-interview · .zone-evidence · .zone-assessment`)이고 `body[data-task]`는 `src/js/ui/task-nav.js`만 바꾼다. `.desktop-app/.mobile-app` 같은 중복 트리, 3000줄짜리 mobile.css 금지 — CSS는 책임별 파일(shell·workspace·components·interview·documents·procedures·modals·start·accessibility)에 둔다.
- 브레이크포인트: ≥1280 v10 4열(부스 304/280·대화·자료·판단 360/330) · 1024–1279 3구역(288·유동·320, 소형 부스) · 768–1023 작업 영역 + 인스펙터 · <768 과업 1개 + 하단 과업 내비게이션. 페이지 가로 스크롤 금지(`tests/e2e/adaptive.spec.js` 불변식).
- 터치: 조작 대상 44px 이상, iOS safe-area·`dvh` 반영. 결정 버튼은 터치에서 첫 탭 무장 → 두 번째 탭 실행(`decision-desk.js`); 단일 탭으로 법적 단계를 바꾸지 않는다.
- 의미색(success·warning·danger·sjp)은 법적·절차적 상태와 결정 데스크 전용. 결정 데스크 밖 계속 버튼은 `.act.primary`, 파괴적 확인은 `.act.danger`(`tests/e2e/design-invariants.spec.js`).
- 초상은 승객 데이터의 여권 성별 표기와 외형이 어긋나지 않아야 한다(신원 대조 게임에서 불일치는 위조 신호로 읽힌다). 초상 파일을 바꾸면 `portrait-rigs.js`의 같은 ID 항목도 함께 바꾼다. 서류에 인쇄된 사진(여권·신분증·생체정보 대조 쌍·감식 비교)은 부스 실물과 같은 그림을 다시 쓰지 않고 `ui/doc-photo.js docPhotoHTML()`로 그린다: 같은 초상 한 장을 리그의 눈 위치로 증명사진 규격에 맞춰 자르고(`services/portraits.js documentPhotoFrame`) 인쇄 톤을 입힌다. 같은 사람임은 원본이 하나라서 보장되고, 위조여권은 계속 `passportPortraitId`의 다른 사람 초상을 쓴다. 서류 사진용으로 별도 생성 이미지를 넣지 않는다(닮지 않은 생성물은 위조 신호로 읽힌다). 표현일 뿐 판정·점수가 읽지 않는다(`tests/unit/document-photo.test.js`, `tests/e2e/document-photo.spec.js`).
- 금지: 사이버펑크/네온/글로우, 의미 없는 그라디언트, 카드 안의 카드, 배지·아이콘 나열, 가짜 통계, 장식 마이크로카피, 터미널 클리셰, 선택한 UI 언어와 무관한 이중언어를 과도하게 섞어 시각 위계를 흐리는 구성, 판정 근거가 아닌 값(긴장도·협조도·언어능력·동행)을 판정처럼 보이게 하는 시각.

## 디자인 변경 워크플로 (Figma ↔ 코드)
- Figma 파일 `INAD — Adaptive Workstation Design System`(https://www.figma.com/design/l2pIaUKNdiFnzpDMsUnFy8)은 시각 언어·IA의 탐색·승인 공간이고, 동작·법률 로직·카피의 소스 오브 트루스는 코드다. 절차는 `docs/design-workflow.md`, 파일 구조는 `docs/figma-workspace-spec.md`.
- 상태는 섹션 이름 접두어 `[Exploration] → [Review] → [Approved] → [Implemented]`로만 표시. 구현 대상은 `[Approved]` 프레임(또는 작업 지시에 명시된 프레임)뿐.
- 자동화는 자신이 만든 노드만 수정·삭제한다. 사람이 만든 프레임·`[Approved]`·`[Implemented]` 섹션은 읽기 전용이며, 바꾸려면 복제본을 새 `[Exploration]` 섹션에 만든다. 변형·변수·스타일은 삭제·개명하지 않고 `13 — Archive`로 옮긴다.
- 화면·컴포넌트를 바꾼 PR은 Figma 프레임 링크, `tokens.css` ↔ Variables 일치, 1440·1024·768·390 스크린샷, `npm run qa` 통과를 포함한다. 코드가 먼저 바뀌면 Figma를 `[Implemented]`로 동기화하고 `docs/figma-workspace-spec.md`를 갱신한다.

## 명령
- `npm run dev` — `src/`를 http://127.0.0.1:4175 로 서빙(네이티브 ESM).
- `npm run build` — `dist/` 모듈러 정적 웹 앱 및 루트 `index.html` 미러 생성.
- `npm run dev:cf` / `npm run deploy:cf` — 빌드 후 Cloudflare Workers 로컬 실행(workerd) / 배포(`wrangler.jsonc`, 헤더는 `deploy/cloudflare/_headers` → `dist/_headers`).
- `npm run lint` — 문법·엔진 DOM 접근·외부 URL·승인되지 않은 네트워크 호출·console.log 검사.
- `npm run test:unit` — 엔진 단위·불변식 테스트(node:test).
- `npm run test:integrity` — 모듈러 빌드 산출물(해시 에셋, 105개 독립 초상화, 성능 예산, 보안 경계) 정적 검사.
- `npm run test:e2e` — Playwright(dist 기준). `INAD_TARGET=legacy|src`로 대상 전환. `tests/e2e/adaptive.spec.js`는 320·390·430·844×390·768·1024·1366·1440 뷰포트 전체 흐름·가로 오버플로·터치 크기(가로·세로 44px)를 검사(legacy에서는 자동 생략). `INAD_CHROMIUM_PATH`(설치된 Chromium), `INAD_PORT`(포트) 지원.
- `npm run eval:dialogue` — 의도 해석 평가(결정적; `--provider`와 `INAD_LLM_*` 환경변수로 모델·하이브리드·주입 내성·지연 측정).
- `node scripts/measure-performance.js`, `node scripts/playtest-personas.js` — v10 성능 측정·페르소나 플레이테스트(빌드 후).
- `npm run npc:local` — 기본 NPC 모델(Kanana 1.5 2.1B, `api/_npc/config.js DEFAULT_MODEL`)을 로컬 OpenAI 호환 서버로 실행(개발용, llama-cpp-python 필요). 운영은 `INAD_LLM_BASE_URL`이 없으면 결정적 경로만 쓴다.
- `npm test` / `npm run qa` — 전체.

## 금지사항
- 기능 축소, 테스트 삭제·약화로 빌드 통과시키기, 생성 파일 직접 수정, `legacy/` 수정, 실제 개인정보 사용, 실제 기관 관인·로고 복제.
