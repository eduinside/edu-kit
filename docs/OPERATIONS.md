# 수업꾸러미 운영 절차 — 꾸러미 파일 + Claude

> 2026-10-02부터 콘텐츠 정본은 **`content/kits/<id>.yaml`**(꾸러미 하나 = 파일 하나)이다.
> 구글 시트 발행(GAS)은 은퇴했다. 시트는 읽기 전용으로 보관하며, 시트에서 발행하지 않는다.
> 전환 배경·결정: [IMPROVEMENT_PLAN_claude-ops.md](IMPROVEMENT_PLAN_claude-ops.md)

## 1. 한눈에

```
요청(운영자 말 · 협업 시트 · 교사 설문)
  → Claude가 content/kits/*.yaml 수정
  → npm run check (오류 0)  → npm run report (변경 보고서를 운영자에게)
  → 작업 브랜치 커밋·push → Cloudflare Pages 미리보기 주소에서 운영자 확인
  → main 병합 → kit.dgedu.link 자동 배포
```

| 명령 | 하는 일 |
|---|---|
| `npm run check` | 발행 전 점검(§4). 꾸러미만 보려면 `npm run check -- so5121 sc5111`. 오류가 있으면 종료 코드 1 |
| `npm run report` | 변경 보고서 — 작업본을 `origin/main`과 꾸러미별로 비교. 기준을 바꾸려면 `npm run report -- <커밋>` |
| `npm run videos` | 영상 점검(§3-4). 결과를 YAML의 `channel`·`status`에 적는다. 꾸러미만: `npm run videos -- so4111` |
| `npm run changes -- <기준> <이름> [사유.json]` | **변경 문서** — 기준 커밋과 지금을 비교해 `docs/changes/<이름>.md`(요약)·`.csv`(전체 행, 엑셀용)를 만든다. 큰 정리·협업 반영을 배포할 때 같은 커밋에 넣는다 |
| `npm run data` | YAML → `data/*.json` + 사이트용 꾸러미별 파일 `public/k/<id>.<hash>.json`·검색 색인(빌드·개발 서버가 자동으로 돌림). 형식 오류가 있으면 실패 |
| `npm run og` | 꾸러미 공유 카드(`public/og/<id>.png`). **새 꾸러미·제목 변경 때만**, 결과를 같은 커밋에 |
| `npm run dev` / `npm run build` | 로컬 확인 / 배포 빌드 |

## 2. 꾸러미 파일 형식

```yaml
id: so4111                 # 파일 이름과 같아야 함. 공유 링크 kit.dgedu.link/so4111 · 조회수 키 — 한 번 정하면 바꾸지 않는다
title: 1-1. 지도로 본 우리 지역
grade: 4                   # 1 · 2 · 3 · 4 · 5 · 6  (1·2학년 = 통합)
# grade_to: 6              # (창체만) 대상 학년 끝 — grade~grade_to 학년 홈 화면에 모두 보인다
sem: 1학기                 # 1학기 · 2학기 · 공통(창체만)
subject: 사회              # 사회 · 과학 · 도덕 · 실과 · 통합(1·2학년 통합교과) · 창체(창의적 체험활동 — 성취기준 없이 topics 필수)
unit: 1단원                # 대단원(홈 화면의 대단원 거르기에 쓰인다)
unit_no: 1
flow: flow                 # flow(핵심 용어 흐름형) · activity(활동형)
sort_order: 1              # 같은 학년·학기·교과 안에서 대단원 다음 순서
published: true

intro:                     # 단원 안내(사이트의 첫 화면)
  core_idea: …
  core_question: …
  concepts:                # 핵심 용어 — def가 있어야 사이트에서 눌렀을 때 풀이가 나온다
    - term: 지도
      def: 우리가 사는 땅의 모습을 …
  topics:                  # (선택) 주제 태그 3~10개 — content/_ref/topics.yaml의 어휘만(목록 밖은 §4 오류). 수업나래가 다른 교과·단원 수업의
    - 지도                 #   활동 주제로 이 꾸러미 영상을 붙일 때 맞춘다 — 단원을 가장 잘 나타내는 것부터, 영상이 실제로 보여 주는 주제까지
    - 지역
  standards:               # 2022 성취기준 — code·text는 원문 그대로(§4 점검)
    - code: "[4사05-01]"
      text: 우리 지역을 표현한 …

stages:                    # 단계 순서 = 화면 순서(영상을 비워 둔 꾸러미는 [])
  - 지도                   #   흐름형: 핵심 용어(질문 없음)
  - name: 생각열기         #   활동형: 생각열기 · 탐구하기(또는 탐구하기1·탐구하기2) · 확장하기 + 탐구 질문
    question: 옛날 사람들이 …

items:                     # 영상 — 목록 순서 = 단계 안의 화면 순서
  - key: v1                # 꾸러미 안 고유. 주소 kit.dgedu.link/so4111/v1 — 기존 key는 바꾸지 않는다
    stage: 지도            # stages에 있는 이름
    title: 사회 용어 풀이 - 지도      # 목차 제목
    use: 수업 중           # 쓰임: 수업 전 · 수업 중 · 수업 후 · 배경지식 (흐름형)
    url: https://www.youtube.com/watch?v=MNPr9bSkzLg
    video_title: …         # (선택) 영상 머리 제목이 목차 제목과 다를 때만
    desc: …                # 영상 설명
    start: 30              # (선택) 재생 구간, 초
    end: 95
    embed: false           # (선택) 임베드 차단 영상만 — 뷰어가 "유튜브에서 열기" 카드로 대신 보여 줌
    # url이 허용 호스트(scripts/field-map.ts FILE_VIDEO_HOSTS, 지금 vod.edunavi.kr)의 https mp4면 파일 영상 — 뷰어가 <video>로 튼다
    source_page: …         # (선택) 파일 영상의 원래 게시 화면(에듀나비 상세) — 출처 줄 「원래 화면」 링크
    channel: 대구미래교육연구원   # ← npm run videos가 채움(사람이 쓰지 않음). 사이트 영상 설명 아래 "출처"로 보임
    status: 임베드차단     # ← npm run videos가 문제 있을 때만 채움

quiz:                      # 개념 확인 OX — 단원당 5~8개 권장, 화면에는 무작위 2문제
  - statement: 지도에서 기호의 뜻은 범례를 보면 알 수 있다.
    answer: O
    explain: 범례는 지도에 쓰인 기호의 뜻을 모아 둔 표예요.
```

- **순서는 목록 순서다.** `sort_order` 숫자는 쓰지 않는다(빌드가 매긴다). 단계·영상·퀴즈를 옮기려면 줄을 옮긴다.
- **새 id 규칙**
  - 사회·과학: 교과 접두사(`so` 사회, `sc` 과학) + 학년 + 학기 + 대단원 + 소단원. 예: 5학년 2학기 사회 3-2 → `so5232`. 과학처럼 소단원이 없으면 `1`.
  - 도덕(`mo`): `mo` + 학년 + 학기 + **교과서 단원 번호(1~8)** + `1`. 예: 5학년 2학기 7단원 → `mo5271`. 국정이라 단원이 전국 같다. 1단원 = 1꾸러미.
  - 실과(`pr`): `pr` + 학년 + **영역(1~5)** + 순번 2자리, 학기 자리 없음. 예: 5학년 영역 4 첫째 → `pr5401`. 검정이라 출판사 단원이 아닌 성취기준 묶음 = 1꾸러미. 묶음 표는 [EXPANSION_PLAN_moral-practical.md](EXPANSION_PLAN_moral-practical.md) §2-2.
  - 창체(`ca`): `ca` + 주제 묶음 2자리 + 순번 2자리, 학년·학기 자리 없음. 예: `ca0101` AI 윤리. `subject: 창체`, `sem: 공통`, 대상 학년은 `grade`~`grade_to`, 성취기준 없음(`standards: []`) 대신 `topics` 필수 — 수업나래(KB 쌤)는 주제 후보로만 붙인다. 맞는 교과 단원이 없는 영상을 주제별로 모은다([INTAKE_PLAN_edunavi.md](INTAKE_PLAN_edunavi.md) §4).
  - 통합교과(`in`): `in` + 학년 + 학기 + **학기 안 단원 번호(1~4)** + `1`. 예: 1학년 1학기 1단원 「학교」 → `in1111`, 2학년 1학기 3단원 「마을」 → `in2131`. 1·2학년 국정 통합교과(바른 생활·슬기로운 생활·즐거운 생활)라 단원(주제) = 꾸러미 1개, `subject: 통합`, 성취기준은 단원의 바·슬·즐 코드 3개. 단원 표는 [EXPANSION_PLAN_integrated-12.md](EXPANSION_PLAN_integrated-12.md) §2-1.
- **새 영상 key**: 꾸러미 안에서 쓰지 않은 다음 번호(`v24`, `v25` …). 지운 영상의 key는 다시 쓰지 않는다(옛 공유 링크가 엉뚱한 영상으로 가지 않게).
- 문장에 `: `·`#`이 들어가거나 `[`·`"`로 시작하면 따옴표로 감싼다. Claude가 쓸 때는 `kitToYaml`(scripts/content.ts) 규칙을 따른다.
- **주제 태그(`intro.topics`)**는 수업나래 3단계가 성취기준 코드가 다른 수업(국어·수학·1·2학년 등)에도 주제가 이어지는 영상을 붙이는 데 쓴다(dge-narae `docs/plans/KIT-TOPIC-MATCH-PLAN.md`). 교사가 계획안에 쓰는 말로 고르고, 새 말이 필요하면 `content/_ref/topics.yaml`에 먼저 더한다. 나래에는 `kit:pull` 스냅샷 때 반영된다.
- 이미지·글 항목(`type: image`/`text`)은 아직 YAML 형식에 없다. 빌드 변환(transform.ts)은 지원하므로, 필요해지면 스키마부터 넓힌다.

## 3. 작업별 절차

### 3-1. 단건 수정("so4122 3번 영상 바꿔 줘")
1. 해당 파일을 고친다. 영상을 바꾸면 `url`·`title`·`desc`를 함께 바꾸고, 바꾼 영상의 `channel`·`status`는 지운다(다음 점검이 다시 채움).
2. `npm run check -- <id>` → `npm run report` → §3-5 발행.

### 3-2. 새 꾸러미 수집(도덕·실과 확장) · 협업 자료 반영(대량 수정)
- **새 꾸러미 수집**은 협업 시트 없이 **후보 기록 파일**로 한다: `content/_candidates/<id>.yaml`에 Claude가 후보 영상을 모으고(`verdict` 1차), 운영자가 대화로 판정(`채택·보류·제외`)하면 `npm run import -- <id>`가 채택한 영상만 `content/kits/<id>.yaml`로 옮긴다. 양식·절차·수집 기준은 [EXPANSION_PLAN_moral-practical.md](EXPANSION_PLAN_moral-practical.md) §3~§5. `_candidates/`는 빌드·`check`가 읽지 않는다.
- 받은 시트·xlsx를 꾸러미 파일로 옮기는 일은 Claude가 읽고 옮긴다. 옮길 때의 원칙:
  - 키(`id`·`key`)로 맞춘다. 행 순서로 맞추지 않는다(5학년 1학기 영상이 엉뚱한 단원에 들어간 사고가 이렇게 생겼다).
  - 협업본에 원본 탭과 `수정본` 탭이 함께 있으면 요청에서 지정한 탭만 쓴다.
  - 옮긴 뒤 `npm run check`, `npm run videos`(새 영상), `npm run report`.
- 옛 시트 시절 병합 절차는 [archive/CONTENT_BATCH_GENERATION.md](archive/CONTENT_BATCH_GENERATION.md).

### 3-2-1. 에듀나비 영상 들여오기
운영자가 에듀나비 목록 주소를 주면: 크롬 에듀나비 탭에서 `scripts/edunavi/collect.browser.js` → 정리본 `content/_sources/edunavi/<날짜>.yaml`(배치 제안) → 운영자 판정 → `npx tsx scripts/edunavi/apply.ts <정리본>` → `npm run videos -- <꾸러미들>` → check·report. 절차·주의는 [INTAKE_PLAN_edunavi.md](INTAKE_PLAN_edunavi.md).

### 3-3. 핵심 용어 풀이·OX 퀴즈 쓰기 규칙
**풀이(`def`)**
- 초등학생이 이해할 수 있는 어휘로, 용어마다 1~2문장으로 쓴다.
- 용어를 그대로 되풀이하는 순환 정의는 피한다.
- 역사·사회 개념은 시대와 맥락을 지나치게 단정하지 않는다. 과학 개념은 관찰 가능한 현상과 교과 수준의 인과관계로 설명한다.
- 다른 꾸러미에 같은 용어가 있으면 가능한 한 같은 풀이를 쓴다.
- 문체는 "~이에요/예요" 체로 맞춘다(활동형 풀이도 2026-10-02에 이 문체로 바꿨다).

**퀴즈**
- 단원당 5~8개를 쓰고, O와 X를 비슷하게(예: 7개면 3:4) 섞는다.
- 사실 확인·개념 관계·자료 해석·생활 적용을 고르게 담는다.
- "항상·절대·전혀"는 실제로 틀림의 근거가 될 때만 쓴다. 관점에 따라 답이 달라지는 문장은 만들지 않는다.
- X 해설은 "틀렸다"로 끝내지 않고 바른 사실을 적는다.
- 내용은 그 단원의 핵심 아이디어·질문·개념·성취기준·영상 범위 안에서만 쓴다.
- AI가 초안을 쓰면 운영자가 변경 보고서로 검수한 뒤 발행한다.

### 3-4. 영상 점검(운영자가 요청할 때)
- 실행: `npm run videos`.
  - 키: `edu-kit/.env`에 `YT_API_KEY=…` 한 줄(저장소에 안 올라감 — `.gitignore`). 환경 변수가 있으면 그쪽이 먼저다.
  - 키(YouTube Data API v3)가 있으면 시트 시절 「영상 점검」과 같은 기준으로 판정한다: 삭제·비공개 / 비공개 / 연령제한 / 국내차단 / 임베드차단.
  - 키가 없으면 oEmbed로 **임베드차단·삭제·채널만** 본다.
  - 파일 영상(mp4)은 키와 상관없이 HEAD 요청으로 본다 — 200·video/*면 정상, 404·410이면 삭제·비공개. 채널은 호스트 표(FILE_VIDEO_HOSTS)의 이름.
- 결과
  - `channel`(모든 영상)과 `status`(문제 있는 영상만)가 YAML에 적힌다.
  - 실행 기록은 `content/_ref/video-check.json`에 남는다.
  - `npm run check`가 문제를 오류·경고로 보여 준다.
- 처리
  - 교체가 먼저다. 학생이 유튜브 사이트로 나가면 추천 영상·댓글에 노출되기 때문이다.
  - 대체 영상이 없을 때만 임베드차단 영상에 `embed: false`를 둔다.
  - 삭제·비공개·연령제한·국내차단은 링크로도 못 보거나 학생에게 알맞지 않다. **교체하거나 뺀다.**

### 3-5. 발행
1. 작업 브랜치에서 고친다(`main`에 직접 커밋하지 않는다).
2. `npm run check`로 오류 0을 확인하고, `npm run build`가 통과하는지 본다.
3. 새 꾸러미나 제목 변경이 있으면 `npm run og`를 돌린다(`npm run report`가 알려 준다).
4. `npm run report`의 결과를 운영자에게 보인다.
5. 여러 꾸러미를 한꺼번에 고쳤으면(정리·협업 반영) `npm run changes -- origin/main <날짜-이름> [사유.json]`으로 **변경 문서**를 만들어 같은 커밋에 넣는다(운영자 지시 2026-10-02).
6. 커밋한다. 메시지는 무엇이 바뀌었는지 쓴다(예: `content: so5121 영상 교체 외 3건`).
7. 브랜치를 push한다. Pages가 미리보기 주소 `https://<브랜치>.edu-kit-br4.pages.dev`를 만든다. 이 주소는 확인용이며 정본 주소가 아니다.
8. 운영자가 미리보기에서 표본 단원을 연다. 확인이 끝나면 `main`에 병합하고, `kit.dgedu.link`에 자동으로 배포된다.
9. 배포 뒤 표본 단원 1~2개를 실제 사이트에서 연다.

### 3-7. 신고 처리("수업꾸러미 신고 확인해 줘")
영상 화면의 「문제 알리기」가 D1 `edukit_reports`에 쌓이고, 운영자 메일로 알림이 온다(하루 상한 `REPORT_EMAIL_DAILY_CAP`, 기본 20통). 계획: [FEATURE_PLAN_report.md](FEATURE_PLAN_report.md).

1. 읽기(묻지 않고 해도 된다):
   ```bash
   npx wrangler d1 execute edu-link-db --remote --json --command "SELECT id,kit_id,item_key,reason,note,item_title,video_id,created_at FROM edukit_reports WHERE status='new' ORDER BY id"
   ```
2. 진단(묻지 않고 해도 된다):
   - 해당 꾸러미를 `npm run videos -- <id>`로 다시 점검한다(실행 기록은 안 남는다).
   - 영상을 직접 열어 본다.
3. **처리 전에 운영자에게 묻는다.** 건마다 다음을 보인다:
   - 신고 요약
   - 진단(실제 문제인지, 이미 고친 것인지)
   - 제안: 교체 · 빼기 · `embed: false` · 문제없음
4. 승인받은 건만 진행한다:
   - §3-5대로 꾸러미를 고쳐 발행한다.
   - D1에 처리 결과를 적는다:
     ```bash
     npx wrangler d1 execute edu-link-db --remote --command "UPDATE edukit_reports SET status='resolved', resolution='<무엇을 했는지>' WHERE id IN (<id들>)"
     ```
   - 문제없음이나 장난 신고는 `status='rejected'`로 적는다.

### 3-8. 모음(맞춤 목록)
- **화면**: 교사가 영상 화면의 「＋ 모음에 담기」로 고르고, 「모음 n」 단추 → 제목·안내 → 「모음 주소 만들기」를 누른다. 수업나래도 `POST /api/mix`(CORS)를 부른다.
- **결과**: `kit.dgedu.link/m/<id>`와 dgedu.link 짧은 주소·QR이 만들어진다. 짧은 주소는 Pages 비밀 값 `DGEDU_LINK_API_KEY`가 있을 때만 생긴다.
- **저장**: D1 `edukit_mixes`. 모음은 고치지 않는다(바꾸려면 새로 만든다).
- 꾸러미에서 영상을 빼거나 key를 바꾸면 그 영상은 모음에서도 사라진다(화면에서 건너뜀). **그래서 key를 바꾸지 않는 규칙이 모음에도 중요하다.**
- 지워 달라는 요청이 오면, 운영자 확인 뒤에 처리한다.
  ```bash
  npx wrangler d1 execute edu-link-db --remote --command "DELETE FROM edukit_mixes WHERE id='<id>'"
  ```
  dgedu.link의 짧은 주소는 운영자 대시보드에서 따로 지운다.
- 계획: [FEATURE_PLAN_mix.md](FEATURE_PLAN_mix.md)

### 3-6. 되돌리기
- `main`에서 문제 커밋을 `git revert`하고 push한다. Pages가 자동으로 다시 배포한다.
- 꾸러미 파일은 git 이력에 모두 남아 있다.

## 4. 점검 항목(`npm run check`)

| 구분 | 항목 |
|---|---|
| ✗ 오류 | YAML 문법·형식(모르는 칸 이름 포함) · 파일 이름 ≠ id · 빌드 변환에서 빠지는 행 |
| ✗ 오류 | 성취기준: 코드에 긴 줄표(–) · 2022 사회·과학·도덕·실과·통합교과 목록에 없는 코드 · 교과가 다름 · 학년군이 다름(1·2학년 = `[2…]`, 3·4학년 = `[4…]`, 5·6학년 = `[6…]`) |
| ✗ 오류 | 단계 이름 중복 · 영상의 단계가 stages에 없음 · key 중복 · 주소의 공백·제어 문자 · 영상 ID를 못 뽑는 주소 · 구간 끝 ≤ 시작 |
| ✗ 오류 | 영상 상태: 삭제·비공개 / 비공개 / 연령제한 / 국내차단 / URL오류 |
| ✗ 오류 | 주제 태그가 어휘(`content/_ref/topics.yaml`)에 없음 |
| ⚠ 경고 | 성취기준 원문과 다름(표기만 다름 / 내용이 다름) · 같은 성취기준을 여러 꾸러미가 씀 |
| ⚠ 경고 | **흐름형 꾸러미의 핵심 개념과 영상 단계가 하나도 안 겹침**(다른 단원 영상일 수 있음) |
| ⚠ 경고 | 핵심 용어 풀이 없음 · 용어 중복 · 영상 없는 단계 · 같은 영상 두 번 · 목차 제목 ≠ 영상 제목 · 정해지지 않은 쓰임 값 |
| ⚠ 경고 | 임베드차단인데 `embed: false` 없음 · `embed: false`인데 마지막 점검에서는 재생이 됨 |
| ⚠ 경고 | 퀴즈 2문제 미만 · 정답이 한쪽뿐 · 같은 문장 반복 · 다른 꾸러미와 같은 문장 |
| ⚠ 경고 | 주제 태그 없음(수업나래 주제 후보에서 빠짐) · 태그 중복 |
| · 참고 | 쓰임 빈칸 · 채널 미기록 · 풀이 없는 용어 수 · 여러 꾸러미가 같이 쓰는 영상 · 마지막 영상 점검 날짜 |

- 성취기준 기준표: `content/_ref/standards-2022.json`(사회·과학·도덕·실과·통합교과 262개). 수업나래 교육과정 데이터(교육부 원본 별책 대조 완료본)에서 뽑았다.

## 5. 하지 말 것

- **`data/*.json`을 고치지 않는다.** 빌드 산출물이라 다음 빌드에 덮인다.
- **`id`·`key`를 바꾸지 않는다.** 공유 링크와 조회수·좋아요(D1)가 이 값에 묶여 있다.
- **원본 구글 시트에서 발행하지 않는다.** 시트의 발행 버튼·GitHub 토큰은 2026-10-02에 은퇴했다.
- 미리보기 배포는 Pages Preview 환경 바인딩을 쓴다. DEPLOY.md가 권하는 dev D1이 묶여 있지 않으면, 미리보기 조회가 운영 조회수에 섞인다.
