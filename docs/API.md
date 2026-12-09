# API 계약 초안

`/api/v1`을 기준으로 한다. 프로젝트 조회·생성과 아래 Unity 토큰 관리 경로는 웹에 구현됐다. 테스트 Supabase 적용과 웹 확인 결과는 [TEST_REPORT.md](TEST_REPORT.md)에 기록한다.

| 메서드·경로 | 인증/권한 | 동작 |
|---|---|---|
| GET /projects | 공개 또는 사용자 JWT | 공개 + 본인 프로젝트, 최대 50개 커서 조회 |
| POST /projects | 사용자 JWT | 본인 소유 프로젝트 생성, 201 |
| GET /projects/:id | 공개 또는 소유자 | 미허용 대상은 404 |
| PATCH /projects/:id | 소유자 | 이름/소개/장르/상태/공개 여부만 수정 |
| GET /projects/:id/connections | 소유자 | 활성 우선 최대 50개 Unity 연결의 공개 가능한 메타데이터 |
| POST /projects/:id/connections | 소유자 | `request_id` UUID로 발급, `201`, 토큰 한 번 표시, `no-store` |
| DELETE /projects/:id/connections/:id | 소유자 | 실제 삭제 대신 revoked_at 설정, 204 |
| POST /projects/:id/connections/:id/rotate | 소유자 | `request_id` UUID, 기존 폐기와 새 발급을 원자적으로 수행, `201` |
| POST /events/batch | Unity Bearer 토큰 | 구현됨. 1–50개 일괄 추가, 중복은 200 응답으로 반환. 테스트 DB 적용 대기 |
| GET /projects/:id/events | 소유자 JWT | 원본 조회; 최신순 (received_at,id) 커서 |
| POST /projects/:id/devlogs | 소유자 JWT | 수동 초안 생성; author_kind는 서버 결정 |
| POST /devlogs/:id/publish | 소유자 JWT | 검토된 공개 텍스트 발행 |
| POST /demo/sessions | 별도 시연 인증/남용 방지 | 만료되는 시연 세션 |
| POST /demo/events/batch | 시연 토큰 | 공통 검증, 별도 저장, 항상 simulation 출처 |

## 수집 본문

```json
{
  "schema_version": 1,
  "events": [{
    "event_id": "a22355f6-b8b2-4b36-969e-a6c27e8ad105",
    "kind": "script.changed",
    "occurred_at": "2026-12-05T03:00:00Z",
    "asset_ref": "58feaa17-7a5e-4cfb-9bb3-82ff0522a4af"
  }]
}
```

project_id, connection_id, source, received_at은 본문에서 받지 않는다. 토큰과 DB에서 결정한다. asset_ref는 선택이며 코드/경로/자유 형식 metadata는 받지 않는다. 알 수 없는 필드는 거절한다.

`parseEventBatch`는 토큰 인증과 분리된 공통 입력 검증이다. 후속 데모에서 같은 입력 계약을 쓰는 이벤트는 이 검증을 재사용할 수 있다. 실제 Unity 수집은 Unity 토큰으로만 인증하고 서비스 DB 함수가 `system_auto`를 지정한다. DB 함수도 허용된 이벤트 필드만 받는다.

응답 200: `{ "accepted": ["UUID"], "duplicates": ["UUID"] }`. 형식 오류가 하나라도 있으면 배치 전체 400, DB 실패면 전부 롤백한다. 같은 연결에서 이미 저장된 ID의 내용이 같으면 `duplicates`에 한 번만 반환한다. 같은 배치 안에 새 ID가 동일한 내용으로 반복되면 `accepted`에 한 번만 반환한다. 내용이 다르면 배치 전체 409로 거절하며 기존 원본은 그대로 둔다. `occurred_at`은 UTC `Z` 표기이며 `received_at`은 DB에서 결정한다.

## 제한 제안값 (부하 검증 후 조정)

- JSON UTF-8만, 압축 요청 미지원, 스트림 읽기 자체를 64 KiB에서 중단. Content-Length만 믿지 않는다.
- 배치 1–50개, UUID·enum·UTC 시각 검증. 미래 5분 초과/과거 7일 초과는 거절하며 시계 오류를 사용자에게 알린다.
- 연결별 고정 1분 창에서 60요청/1,000이벤트. DB가 연결 행을 잠그고 원자적으로 계산한다. 중복과 충돌 배치도 한도에 반영한다.
- 인증 전 별도 IP/전체 한도와 플랫폼 요청 보호를 적용한다. 신뢰할 수 있는 프록시의 IP만 사용한다.
- demo 세션 1시간/200이벤트, 분당 10요청, 세션 발급에도 IP 한도. 운영 DB와 별도 테이블·자격증명 경로 사용.
- 401 무효/만료/폐기 토큰, 403 권한 부족, 413 본문 초과, 415 형식 오류, 429+Retry-After 한도, 503 일시 실패. 오류는 `{error:{code,message,request_id}}`로 비밀 없이 반환한다.

## 토큰과 세션

발급·재발급의 JSON 본문은 `{ "request_id": "UUID" }`만 받으며 성공 응답은 `{ "connection": {...}, "token": "..." }`이다. 재시도에는 같은 UUID를 사용한다. 응답을 잃은 이미 완료된 요청은 `409`로 거절하며 목록에서 연결 ID를 확인한 뒤 해당 연결을 재발급할 수 있다. 폐기는 본문 없이 호출하고 이미 폐기된 연결에도 `204`를 반환한다. 프로젝트당 발급·재발급은 분당 5회, 활성 Unity 연결은 최대 10개다.

토큰은 암호학적 난수 32바이트 이상, 서버에는 SHA-256 해시만 저장, 기본 만료 90일 제안. 토큰 발급 직후 한 번만 보여준다. 폐기·한도·쓰기 작업은 잠금/트랜잭션으로 경합을 제어하여 폐기 완료 후 새 수집이 통과하지 않게 한다. 회전 후 이전 연결에 남은 큐를 새 연결로 조용히 바꾸지 않는다.

웹은 Supabase SSR 세션 검증을 사용한다. 쿠키 기반 변경 요청은 Origin/CSRF를 검증하고 사용자 JWT로 소유권을 확인한다. Unity 수집 API는 웹 쿠키를 인증 수단으로 쓰지 않는다. 로그에는 토큰, 요청 본문, 개인 경로를 남기지 않는다. 공개 일지는 HTML을 그대로 렌더링하지 않고 허용된 텍스트/안전한 Markdown만 처리한다.

## 기본 개발 현황 공개

공개 프로젝트 등록 시 POST /api/v1/projects는 overview_consent_version에 development-overview-v1을 요구한다. PATCH /api/v1/projects/:id는 소유자의 공개 범위 변경을 처리한다. 공개 또는 기존 공개 프로젝트의 기본 현황 활성화에는 같은 버전의 동의가 필요하다. 비공개 전환 시 현재 동의는 종료된다.

GET /api/v1/projects/:id/development-overview는 유효한 동의가 있는 공개 프로젝트에 한해 최근 활동일, KST 기준 30일 달력, 활동 일수, 도구별 수신 상태, AI 관측 상태 및 분석 지원 상태를 반환한다. 비공개 및 미동의 프로젝트는 404다. 상태 변경 요청은 기존 세션과 Origin 검증을 사용한다.

## 007 스크립트 내용 재관측

script.changed의 asset_ref는 선택형이다. script.content_revisited에서는 로컬 무작위 UUID asset_ref가 필수다. 신규 종류는 기존 배치 스키마 1로 전송하고, 짝이 되는 script.changed와 각각 다른 event_id를 사용한다. 여기에 내용 해시, 이름, 경로, 원본 GUID 또는 코드 필드를 추가하지 않는다. API·DB가 007 계약을 지원한 뒤 새 플러그인을 연동한다.

## 008 서버 기반 반복 활동 집계

GET /api/v1/projects/:id/development-overview의 patterns에는 version, starts_at, ends_at, total_changes, identifiable_changes, identifiable_percent, delayed_events, clock_excluded_events와 규칙별 상태가 포함된다. 상태는 observed, not_observed, insufficient_data이며 분모가 0이면 식별 가능 비율은 null이다. 이전 DB의 not_available 응답도 화면에서 처리한다. 비공개 또는 동의가 철회된 프로젝트는 기존과 동일하게 404다.

## 009 선택 기록 공개

GET /api/v1/projects/:id/devlogs는 기본적으로 발행된 일지를 최대 50개 반환한다. 소유자는 `state=draft` 또는 `state=scheduled`로 초안과 예약 일지를 조회할 수 있다. 응답의 `next_cursor` 값을 같은 상태의 후속 요청에 `cursor`로 전달한다. 공개·예약은 발행 시각, 초안은 생성 시각을 사용하며 같은 시각의 행은 ID로 정렬한다. POST는 request_id, title, body, event_ids를 받아 비공개 수동 초안을 만든다. 선택할 수 있는 대상은 해당 프로젝트의 실제 자동 수집 이벤트 최대 50건이다. 서버는 종류별 건수만 일지 텍스트에 추가한다.

POST /api/v1/devlogs/:id/publish는 소유자가 검토한 수동 초안을 발행한다. DELETE는 소유자의 일지를 작성 유형에 관계없이 비공개로 전환하며 행은 보존한다. 발행에는 공개 프로젝트와 유효한 공개 동의가 필요하다.

## 데모, AI 및 커뮤니티 확장

- `POST /api/v1/demo`는 로그인과 서버 데모 플래그를 요구한다. 서버가 시뮬레이션 출처와 허용 시나리오를 결정한다.
- 데모 화면은 `demo_activity_calendar(p_project_id)`로 한국 시간 오늘을 포함한 30일의 날짜와 관측 여부를 읽는다. 소유자 및 공개 동의가 유효한 데모의 방문자에게만 반환한다. 기존 `GET /api/v1/projects/:id/development-overview`의 실제 활동 집계와 원본 이벤트 권한은 유지한다.
- `POST /api/v1/projects/{id}/devlogs/ai`는 소유자의 선택 기록과 명시적 동의를 검증하고, 선택한 종류별 건수만 AI 제공자에게 보낸다. 새 일지는 비공개다. `/api/v1/devlogs/{id}/review`에서 수정·검토 후 공개를 요청할 수 있다.
- AI 초안은 사용자별 하루 3회까지 시도할 수 있다. 입력·소유권 검증이 끝난 뒤 Gemini에 요청하기 직전에 예약하므로 제공자 오류나 시간 초과도 포함된다. DevTrace의 `429 RATE_LIMIT`은 다음 00:00 UTC까지의 초를 `Retry-After`로 반환한다. Gemini의 `429 PROVIDER_RATE_LIMIT`은 제공자가 준 재시도 시간이 있을 때만 이 헤더를 반환한다. 제공자 일시 장애는 `503 PROVIDER_UNAVAILABLE`, 시간 초과는 `504 PROVIDER_TIMEOUT`, 응답 형식 문제는 `502 PROVIDER_RESPONSE`로 구분한다.
- `POST /api/v1/ai-events`는 AI 도구 전용 Bearer 토큰과 `event_id` 하나를 받는다. 토큰에 연결된 프로젝트·도구를 서버가 결정한다. Unity 토큰, 임의 출처 및 추가 필드가 거절된다.
- 공개 탐색은 `/explore`에서 프로젝트명·공개 개발자명·설명 검색과 장르·연동 도구·데모 필터를 제공한다. 최근 활동순이 기본이며 등록순과 프로젝트명순도 제공한다. 화면은 서버의 전체 결과 수와 정렬에 맞는 커서를 사용하고 한 페이지에 최대 24개를 표시한다. `mode=demo`로 데모 전용 목록에 접근할 수 있다. 외부 게임 링크는 소유자가 `PATCH /api/v1/projects/{id}/play-link`로 설정한다.
- `POST /api/v1/projects/{id}/community`는 로그인 세션과 같은 사이트 Origin을 요구한다. `action`은 `follow`, `unfollow`, `comment`, `edit`, `remove`, `feedback` 중 하나다. 댓글 작업에는 `devlog`, 수정·삭제에는 `message`, 메시지 작성·수정에는 최대 1000자의 `body`가 필요하다. 사용자별로 분당 10건을 제한한다.
- `GET /api/v1/projects/{id}/community?devlog={id}`는 발행된 일지의 댓글만 반환한다. 공개 미리보기는 `view=public`으로 익명 권한을 적용한다. 예약·철회 일지 또는 비공개 프로젝트는 404다.

## 017 프로젝트 게시판

- `GET /api/v1/projects/{id}/board`는 최신순으로 10개씩 반환한다. 목록은 선택적으로 `type`에 `technical`, `ideas`, `feedback`, `announcement`를 받는다. `post`에 게시글 UUID를 보내면 상세와 댓글 목록을 반환한다. 다음 페이지는 응답의 `next`에 담긴 `created_at,id`를 쉼표로 이어 `before`에 전달한다. 프로젝트 소유자와 공개 동의가 유효한 공개 프로젝트의 방문자가 조회할 수 있다. 응답에는 사용자 식별자 대신 수정·삭제 가능 여부가 포함된다.
- 같은 경로의 `POST`는 세션과 같은 사이트 Origin을 요구한다. 성공 시 `{ id }`를 반환한다. 생성은 201, 그 밖의 변경은 200이다. 지원하지 않는 필드와 공백뿐인 본문은 400, 조회·변경 권한이 없는 대상은 404다. 팔로우·일지 댓글·비공개 피드백과 사용자별 분당 10건을 공유한다.

| `action` | 필수 필드 |
| --- | --- |
| `create_post` | `kind`, `title`(120자), `body`(5000자) |
| `edit_post` | 위 필드와 `post` |
| `remove_post`, `close_post`, `open_post` | `post` |
| `create_comment` | `post`, `body`(1000자) |
| `edit_comment` | `post`, `comment`, `body`(1000자) |
| `remove_comment` | `post`, `comment` |

## 018 프로젝트 대표 이미지

- `GET /api/v1/projects/{id}/cover`는 현재 이미지를 WebP로 반환한다. 선택적 `v`는 현재 객체 파일명과 일치해야 한다. 이미지 미등록, 구 버전 또는 접근할 수 없는 프로젝트에는 404를 반환한다. 응답은 쿠키별로 구분하며 캐시하지 않는다.
- `PUT /api/v1/projects/{id}/cover`는 소유자 세션과 같은 사이트 Origin을 요구한다. 파일 바이트를 본문에 보내고 `X-Image-Extension`에 `jpg`, `jpeg`, `png`, `webp` 중 파일 확장자를 지정한다. 원본은 최대 4 MiB(4,194,304바이트)다. 크기 초과는 413, 형식 위조·디코딩 오류는 415, 동시 교체 충돌은 409, 요청 한도 초과는 429다. 성공하면 `{ cover_path }`를 반환한다. [Vercel Functions 요청 본문 한도](https://vercel.com/docs/functions/limitations#request-body-size)
- 업로드는 사용자별 10분에 최대 10회, 동시에 최대 2건을 예약할 수 있다. 예약은 이미지 디코딩 전에 처리한다. 실패 시 재시도할 수 있으며 기존 이미지 경로는 새 이미지 연결에 성공한 뒤 교체한다.
- 디코딩은 최대 1,600만 픽셀로 제한한다. 서버는 회전 정보를 적용하고 가로·세로 중 긴 변이 2560px를 넘으면 축소한 뒤, 첫 프레임을 메타데이터 없이 WebP로 저장한다.
- `DELETE /api/v1/projects/{id}/cover`는 같은 소유권 검사 뒤 경로를 제거하고 `{ cover_path: null }`을 반환한다. 프로젝트 등록 폼은 기존 프로젝트 생성 API를 사용하고 선택한 이미지는 생성된 프로젝트에 별도 요청으로 저장한다. 이미지 저장에 실패해도 프로젝트를 다시 만들 필요 없이 같은 프로젝트에 재시도할 수 있다.
