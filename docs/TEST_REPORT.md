# 테스트 및 검증 결과

## Unity 개발 이벤트 수집 API

- 새 수집 E2E는 구현 전 `404`를 확인했다. 구현 후 로컬 Supabase 시뮬레이션의 데스크톱 수집·토큰 관리 E2E 2개와 해당 실행의 프로덕션 빌드가 통과했다. 공유 JSON 검증을 포함한 Node 검사 8개와 lint도 통과했다.
- 테스트는 무토큰·데모·폐기 토큰 거절, 출처·프로젝트 필드 주입 거절, 크기·개수·시각 검증, 유효 배치, 같은 이벤트 재시도, 다른 내용으로 재사용한 UUID의 충돌과 앞선 이벤트까지 롤백하는 응답 흐름을 확인했다. DB 동작은 시뮬레이션 결과와 분리한다.
- `202612050004_unity_ingestion.sql` 및 `supabase/tests/unity_ingestion.sql`은 실제 Supabase에 적용·실행하지 않았다. 실제 권한, DB 트랜잭션과 폐기 경합, 연결별 제한은 테스트 DB에서 검증해야 한다. 인증 전 IP·전체 요청 보호는 배포 환경 검증 항목으로 남아 있다.

후속 검증에서는 독립 브라우저 컨텍스트에서 쿠키 없이 수집을 호출했다. 정상 토큰 저장, 형식이 맞는 미발급 토큰·데모 토큰·만료 토큰·폐기 토큰의 `401`, 프로젝트·연결·출처·수신 시각·소스 코드 필드 거절, 재시도·충돌 처리를 해당 수집 E2E 1개에서 확인했다. 이 실행의 빌드와 lint 및 Node 테스트 8개도 통과했다.

기존 마이그레이션 001–003과 수집 마이그레이션 004를 임시 인메모리 PostgreSQL(PGlite 0.6.1)에 적용했다. Supabase 역할과 최소 `auth` 스키마를 로컬에서 재현해 `unity_ingestion.sql`을 실행했고 권한, 토큰과 프로젝트 연결, 만료·폐기 차단, 필드 주입, 중복·충돌 롤백, 분당 한도에서 `PASS`를 확인했다. 마지막에 합성 사용자·이벤트·한도 행이 0건임을 확인했다. 여러 DB 세션의 동시성 및 실제 Supabase PostgREST 경유는 이 실행으로 확인하지 않았다.

## 이메일 확인 콜백 회귀

- 앱의 회원가입 호출이 PKCE challenge와 `/auth/confirm` 리다이렉트를 보냄을 로컬 시뮬레이션에서 확인했다. 기존 콜백은 `token_hash`만 처리했다. 수정 후 가입 브라우저 쿠키의 verifier가 challenge와 일치할 때 코드가 세션으로 교환되고 보호 페이지를 읽을 수 있었다. verifier 없는 요청과 코드·해시를 함께 보낸 요청은 거절됐다. 기존 이메일 해시 검증과 내부 리다이렉트도 통과했다.
- 프로덕션 빌드를 포함한 이메일 확인 관련 Playwright **9개 통과**, lint 종료 0. 실제 메일 수신과 Supabase 대시보드의 템플릿·Redirect URL 값은 미검증이다.

## Unity 연동 토큰 관리

- 자동 검사: `npm.cmd test` 8개 통과, `npm.cmd run lint` 및 `npm.cmd run typecheck` 종료 0. 프로덕션 빌드를 포함한 `npm.cmd run test:e2e`에서 Chromium 데스크톱·태블릿·모바일 **48개 통과**. Supabase는 루프백 시뮬레이션을 사용했다.
- 추가 E2E는 공개 프로젝트에 대해서도 익명·타인의 토큰 관리 요청 거절, Origin 검사, 도구 주입 거절, 소유자 발급 및 화면의 최초 표시, `no-store`, 새로고침과 목록의 토큰 비노출, 중복 재발급 충돌, 반복 폐기를 확인했다.
- 구현 전 테스트에서 관리 경로가 없어 404를 확인했다. 구현 후 Next.js가 본문 없는 DELETE에 빈 스트림을 제공해 400이 반환되는 문제가 있었고, 실제 데이터의 유무를 확인하도록 수정했다. 최종 실행에서 회귀 테스트가 통과했다.
- 실제 Supabase 검증(사용자 실행): DevTrace 테스트 프로젝트에 `202612050003_unity_connections.sql`을 적용하고, `supabase/tests/unity_connections.sql`에서 `PASS: Unity connection permissions and lifecycle; rolling back fixtures`를 확인했다. 사용자 요청에 따라 이미 통과한 검사를 반복 실행하지 않았다.
- 웹 수동 검증(사용자 확인): 연동 토큰 관리 기능이 정상 동작했다. 실제 배포 환경 로그의 비밀 제외 및 별도 DB 동시 요청 부하 검증은 실행하지 않았다.

## SQL 권한 검사 및 실제 access token 만료 확인 (2026-12-06)

- **SQL 권한 검사 통과(사용자 실행).** 사용자가 DevTrace SQL Editor에서 `postgres` 역할로 `supabase/tests/security.sql` 전체를 실행하고 `PASS: role/RLS/GRANT/creation assertions completed; rolling back fixtures`를 확인했다. 파일은 `BEGIN`부터 마지막 `ROLLBACK`까지 한 트랜잭션으로 실행하며, 역할·JWT claims와 합성 행은 해당 실행에만 사용한다.
- 테스트 B의 실제 access token `exp`는 `2026-12-06T03:59:15.000Z` (12:59:15 KST)다. local scope 로그아웃은 `204`였고, 만료 전 동일한 서명된 bearer로 B의 합성 프로젝트를 직접 조회한 결과는 `200`, 1행이었다. 이 결과는 로그아웃 뒤에도 발급된 access token이 만료 전까지 Data API에서 유효할 수 있음을 확인한다.
- **실제 access token 자연 만료 차단 통과.** 13:00:21 KST에 같은 bearer로 토큰 갱신 없이 동일 Data API를 요청했고, `401 / PGRST303`과 만료 오류를 확인했다. 임시 검사 명령은 오류 코드를 `PGRST301`로 고정해 종료 코드 1을 냈다. 실제 응답인 `PGRST303`은 JWT 클레임 검증 실패를 뜻하므로 HTTP 401과 만료 오류를 확인하는 접근 차단 요건은 충족했다. 토큰과 비밀번호는 출력하거나 파일에 저장하지 않았으며 만료 설정과 보안 정책을 변경하지 않았다.
- 만료 검사 코드를 [`supabase/tests/assert-expired-token.mjs`](../supabase/tests/assert-expired-token.mjs)에 저장했다. HTTP 401, `PGRST301` 또는 `PGRST303`, 명시적 만료 메시지가 모두 있어야 통과한다. 실제 관측 응답 요약을 입력해 통과를 확인했고, 만료 메시지가 없는 401은 거부됨을 확인했다.
- **인증·프로젝트 관리 단계 종료.** 사용자가 Supabase에서 합성 프로젝트 한 행과 Auth 테스트 계정 A/B를 삭제했다고 확인했다. 로컬 `.env.local`에서는 A/B 이메일·비밀번호 변수 네 개만 제거했다. SQL 합성 행은 `ROLLBACK`으로 정리됐다. 기존 E2E와 실환경 권한 검사는 반복 실행하지 않았다.

## 실제 테스트 계정 A/B 검증

승인된 DevTrace 테스트 프로젝트에서 사용자가 준비한 이메일 확인 완료 계정 A/B와 기존 publishable key를 사용했다. Auth와 PostgREST에 직접 요청한 검사 16개와 로컬 앱을 실제 Supabase에 연결한 검사 9개가 통과했다. 프로덕션 빌드도 종료 코드 0이었다.

| 항목 | 실제 결과 |
|---|---|
| 로그인·소유자 경로 | A/B 비밀번호 로그인 `200` 및 이메일 확인 상태 확인. B가 앱과 같은 `create_project` RPC로 비공개 프로젝트 한 건을 생성했고 동일 요청의 재시도는 같은 ID를 반환했다. B 조회 및 이름 수정은 각 1행이었다. |
| 익명·계정 간 RLS | 이미 존재하는 B 비공개 행을 익명과 A가 직접 조회하면 둘 다 0행이었다. A의 이름 수정 요청은 0행이었고, B로 다시 조회해 이름이 그대로임을 확인했다. 앱 상세 API에서도 익명·A는 `404`, B는 `200`이었다. |
| GRANT | A의 직접 `projects` INSERT와 B의 `owner_id` UPDATE가 각각 `403 / 42501`로 거부됐다. |
| 실제 세션 | A/B Auth 로그아웃은 `204`, 직후 기존 refresh token은 `400 / refresh_token_not_found`였다. 로컬 앱에서는 로그인 쿠키 발급, 로그아웃 시 쿠키 제거, 이후 본인 목록 `401`을 두 계정에서 확인했다. |
| 후속 검증 | 자연 만료 후 재요청과 `security.sql` 결과는 위 절에 기록했다. 계정은 이메일 확인이 끝난 상태로 제공받아 새 가입 및 확인 메일 흐름은 이번에 재실행하지 않았다. |

합성 프로젝트 한 건이 생성됐으며 사용자에게 삭제 대상 프로젝트와 테스트 계정 A/B의 UUID를 전달했다. 삭제는 프로젝트 행을 먼저 정리한 뒤 해당 Auth 계정 두 개에만 적용한다. 보안 정책과 만료 설정은 변경하지 않았다.

## 마이그레이션 수동 적용 후 실제 Supabase 검증

사용자가 DevTrace 테스트 프로젝트의 SQL Editor에서 `202612050001_initial.sql`과 `202612050002_project_creation.sql`을 순서대로 실행해 성공했다고 확인했다. 검증은 URL 일치 확인 후 기존 publishable key로 수행했다.

| 항목 | 실제 결과 |
|---|---|
| Data API 및 스키마 | `profiles`, `projects`, `devlogs`는 `select=id&limit=0`에 각각 `200`. `projects.request_id` 조회도 `200`으로 두 번째 마이그레이션의 컬럼을 확인했다. |
| 익명 GRANT 및 스키마 노출 | `project_connections`와 `development_events` 조회, `create_project` RPC 호출이 각각 `401 / 42501`로 거부됐다. RPC에는 행을 만들 수 없는 null 인수만 사용했다. `private` 스키마 접근은 `406 / PGRST106`으로 거부됐다. |
| 익명 비공개 프로젝트 | `visibility=eq.private` 조회는 `200`, 0행이었다. 존재가 확인된 비공개 테스트 행을 대상으로 한 차단은 미검증이다. |
| Auth 및 잘못된 인증 정보 | Auth 설정 `200`, 이메일 가입 활성화 및 이메일 확인 필요. 존재하지 않는 합성 계정의 로그인은 `400 / invalid_credentials`. 잘못된 bearer는 Auth에서 `403 / bad_jwt`, Data API에서 `401 / PGRST301`. 합성 refresh token은 `400 / validation_failed`. 실제 만료·폐기된 세션은 미검증이다. |
| 성공 경로와 계정 간 RLS | 회원가입·이메일 확인·로그인 성공, 프로젝트 등록·조회·수정, A/B 간 비공개 조회 및 수정 차단, `security.sql` 전체 검증은 미실행이다. |

이 검증에서 테스트 계정이나 행을 생성하지 않았다. 이메일 확인에 사용할 테스트 주소와 검증 후 행·Auth 사용자 정리 경로가 필요하다. 일반 사용자와 `service_role`에는 `projects` DELETE가 부여되지 않아 합성 프로젝트 정리는 SQL Editor 등 DB 관리자 경로로 해당 행만 삭제해야 한다. Auth 사용자는 Authentication → Users에서 해당 테스트 계정만 정리할 수 있다. 실제 RLS와 세션 검증이 남아 다음 단계 착수를 보류한다.

## 승인된 Supabase 테스트 프로젝트 연결 확인 (2026-12-06)

- 사용자가 DevTrace를 운영 데이터가 없는 개발·테스트용 프로젝트로 확인하고 기존 마이그레이션 두 건의 적용을 승인했다. `.env.local`의 프로젝트 URL이 승인된 주소와 정확히 일치함을 확인했다.
- 실행 환경에는 DB 연결 자격 증명과 Management API 토큰이 없었다. 브라우저 연결도 `The browser access host is unavailable`을 반환했다. 연결 설정이나 보안 정책을 바꾸지 않았다.
- 마이그레이션 적용, `security.sql`, 실제 계정 A/B의 권한 및 만료·거부 세션 검증은 SQL 실행 권한을 확보할 때까지 보류한다. 이번 시도에서 원격 데이터 및 스키마 변경, 테스트 계정 생성·삭제는 없었다.

## 인증·프로젝트 단계 최종 검증 (2026-12-06)

| 항목 | 실행 결과 |
|---|---|
| 전체 E2E | `npm.cmd run test:e2e` 종료 0. Chromium 데스크톱·태블릿·모바일에서 **45개 통과, 0개 실패, 0개 건너뜀** (13.9초). Next.js 빌드와 로컬 Supabase 응답 시뮬레이션을 사용했다. |
| 앱 세션 회귀 | 시뮬레이션에서 유효한 refresh token으로 만료된 access token을 갱신하고 쿠키를 교체했다. 폐기된 세션으로 보호 페이지에 접근하면 로그인 화면으로 이동했다. Auth가 거부한 세션의 프로젝트 상세·목록 API는 `401`과 `no-store`를 반환했다. |
| 앱의 사용자 격리 | 시뮬레이션에서 다른 계정의 비공개 프로젝트 상세는 `404`, 본인 목록에서는 해당 프로젝트가 제외됐다. 비로그인 프로젝트 생성·본인 목록 요청은 `401`이었다. |
| 실제 Supabase 연결 | 로컬 설정의 publishable key로 읽기 전용 요청을 보냈다. Auth 설정은 `200`, `projects` 스키마 확인은 `404 / PGRST205`였다. 프로젝트 테이블이 Data API 스키마 캐시에 없어 현재 구성에서는 권한 시나리오를 실행할 수 없다. |
| 실제 GRANT·RLS 및 세션 | 미실행. 익명 비공개 조회, A의 B 데이터 조회·수정 차단, 만료·거부 세션 차단을 실제 서비스에서 확인하지 못했다. 운영 데이터, 실제 계정 생성, 마이그레이션 등 원격 쓰기는 없었다. |

이번 실행에서 실패한 E2E는 없었으며 기능과 검증 조건을 변경하지 않았다. 이전 회귀 수정 이후 전체 E2E가 처음으로 통과했지만, 다음 단계 착수 판정은 보류한다. 테스트 전용 Supabase를 확인하고 기존 마이그레이션 두 건의 적용 승인을 받은 뒤, `supabase/tests/security.sql`과 실제 테스트 계정 A/B·익명·세션 검증을 실행해야 한다.

날짜: 2026-12-05. 성공한 항목과 실행하지 못한 항목을 구분한다.

## Playwright E2E 도입 (최신)

- 사용자 요청에 따라 내장 Browser 복구를 중단하고 @playwright/test 1.65.2를 web workspace devDependency로 실제 설치했다. Chromium 159.0.8154.6 / Playwright build v1255를 설치했다. npm 설치 감사 결과 취약점 0건.
- `npm.cmd run test:e2e:install`: 최초 `Error: EPERM: operation not permitted, mkdir 'C:\Users\dnlse\AppData\Local\ms-playwright'`. 명령별 권한 승인 후 설치 종료 0.
- `npm.cmd run test:e2e`: sandbox 최초 `Error: spawn EPERM`, 종료 1. 권한 승인 후 설치 완료 확인 전에 실행한 중간 시도는 브라우저 launch 실패 6개/skip 3개였다. 설치 완료를 확인한 뒤 동일 명령으로 2회 연속 성공했다. 중간 실패를 제품 회귀 또는 성공으로 기록하지 않는다.
- 최종 실행: 각각 **6 passed, 3 skipped**, 종료 0 (6.6초, 5.4초). 각 실행에서 프로덕션 빌드를 수행하고 테스트 서버를 자동 관리했다.
- Chromium desktop 1440×900 / tablet 768×1024 / mobile 375×812에서 홈 HTTP 200, title/lang/heading/미구현 안내, 가로 넘침 없음, 주요 요소가 화면 너비 안에 있는지 검증했다. 홈 console.error 및 pageerror 0개.
- 존재하지 않는 경로의 HTTP 404/404 heading, 브라우저 뒤로 이동 후 홈 복귀 및 pageerror 0개를 검증했다. 이 테스트는 예상 HTTP 404의 콘솔 리소스 오류를 검사하지 않는다.
- 각 화면 크기의 home.png/not-found.png 총 6개 장면을 test-results에 저장하고 HTML 보고서에 첨부했다. 데스크톱/모바일 홈 이미지를 직접 열어 한글·레이아웃을 확인했다. 제목의 줄바꿈은 현재 디자인 그대로이며 픽셀 비교/전면 접근성 검사는 하지 않았다.
- 버튼/링크 상호작용은 실제 제품에 대상이 없어 3개 명시적 skip. 브라우저 history 이동 검증을 제품 버튼 클릭 성공으로 간주하지 않는다.
- `npm.cmd test`: 기존 3개 통과. `npm.cmd run lint`, `npm.cmd run typecheck`: 종료 0. E2E가 포함한 build도 통과했다. Node의 NO_COLOR/FORCE_COLOR 중복 환경 경고가 있었으나 브라우저 콘솔 오류와는 별개다.
- 보안 설정, DB, 키, 원격 연결, 제품 코드는 변경하지 않았다. 실패 trace와 스크린샷은 gitignore 처리했다. 재현 방법 및 산출물 위치는 README를 따른다.

공식 근거: [Playwright 설정](https://playwright.dev/docs/test-configuration), [서버 자동 관리](https://playwright.dev/docs/test-webserver), [스크린샷 비교와 환경 차이](https://playwright.dev/docs/test-snapshots).

## 네트워크 복구 후 재검증 (최신 상태)

아래 결과가 과거 설치 실패 기록보다 우선한다.

| 항목 | 실제 실행/관찰 | 결과 |
|---|---|---|
| 연결 | `npm.cmd ping` | PONG 206ms, 종료 0 |
| 설치 | `npm.cmd install --offline=false --cache .npm-cache --fetch-retries=0 --fetch-timeout=20000` | 종료 0, 381 packages 감사, 실제 package-lock.json 생성/유지 |
| 의존성 | `npm.cmd ls --depth=0` | 종료 0, 누락/invalid 없음 |
| 취약점 | `npm.cmd audit --offline=false --cache .npm-cache` | 알려진 취약점 0건 (검사 시점 기준) |
| 기존 정적 테스트 | `npm.cmd test` | 3개 통과, 0개 실패 |
| lint | `npm.cmd run lint` | 최초 PostCSS 익명 default export 경고 1개; 명명한 config로 수정 후 경고·오류 0개 |
| TypeScript | `npm.cmd run typecheck` | 종료 0 |
| 프로덕션 빌드 | `npm.cmd run build` | sandbox에서 TypeScript worker spawn EPERM; 사용자 권한 승인 후 동일 명령 종료 0, `/` 및 `/_not-found` 정적 생성 |
| 로컬 프로덕션 서버 | `npm.cmd run start --workspace @devtrace/web -- --hostname 127.0.0.1 --port 3100` | Ready; Invoke-WebRequest로 `/` HTTP 200, DevTrace, lang=ko, 미구현 안내, 연결 CSS HTTP 200 확인 |
| 시각 검증 | 브라우저 도구로 localhost 접속 시도 | `The browser access host is unavailable`; 실제 화면·반응형·접근성 검증 미완료 |
| 다음 단계 환경 | 파일 존재 여부 및 Get-Command | `.env.local` 없음; psql/Supabase CLI/Docker는 PATH에서 발견되지 않음; 키 값 조회 없음 |
| Git | `git status --short` | Git 저장소 아님; 커밋/원격 연결 없음 |

설치 버전: Next.js/eslint-config-next 16.5.0, React/react-dom 19.3.1, Tailwind/@tailwindcss/postcss 4.3.5, TypeScript 5.9.3, ESLint 9.39.5, @supabase/ssr 0.7.0, @supabase/supabase-js 2.120.0. 실행 환경은 Node 26.13.0/npm 11.20.0이다.

변경 범위는 실제 잠금 파일, PostCSS 경고 수정, 상태 문서다. 새 비즈니스 로직이나 의존성은 추가하지 않았다. 기존 SQL 텍스트 테스트는 실제 RLS/GRANT 검증이 아니다. 원격 DB/Auth/Realtime/Unity/AI 검증과 배포는 미실행이다. 다음 순서는 화면 확인 → 단계 1 테스트 구현 → 승인된 테스트 DB 적용 및 역할별 실행 검증이다.

공식 설치 기준 재확인: https://nextjs.org/docs/app/getting-started/installation (2026-12-05).

## 이전 시도 기록

| 항목 | 실제 실행/관찰 | 결과 |
|---|---|---|
| 작업 디렉터리 | Get-Location, Get-ChildItem -Force | 최초 빈 폴더, 기존 파일 덮어쓰기 없음 |
| Node/npm/Git | 버전 명령 | Node 26.13.0, npm.cmd 11.20.0, Git 2.56.0 |
| Unity | 설치 디렉터리 조회 | 6000.6.7f1 폴더 확인; 실행 여부 미검증 |
| Codex | codex --version | 0.170.0 확인; 임시 alias 쓰기 경고 발생 |
| npm 기본 명령 | npm --version | PowerShell npm.ps1 실행 정책 오류; npm.cmd로 해결 |
| registry 조회 | npm.cmd view next/create-next-app version | 기본 offline 설정 ENOTCACHED |
| registry 접근 확인 | npm.cmd view next version --offline=false --cache .npm-cache --fetch-retries=0 --fetch-timeout=15000 | ECONNREFUSED, 환경 네트워크 제한 |
| 실제 설치 | npm.cmd install --offline=false --cache .npm-cache --fetch-retries=0 --fetch-timeout=10000 | @supabase/ssr registry 접근 ECONNREFUSED, 설치 실패 |
| 최초 테스트 | npm.cmd test (node --test) | 하위 프로세스 생성 EPERM, assertions 실행 전 실패 |
| 직접 테스트 | node tests/scaffold.test.mjs | 3개 통과, 0개 실패 |
| lint | npm.cmd run lint | eslint 미설치로 실패 |
| TypeScript | npm.cmd run typecheck | tsc 미설치로 실패 |
| 프로덕션 빌드 | npm.cmd run build | next 미설치로 실패 |
| SQL | 정적 보호 설정 검사 | RLS 선언 등 텍스트 검사만, PostgreSQL 실행 안 함 |
| 원격 DB/Auth/Realtime | 미실행 | 키 입력/DB 적용 및 실제 기능 구현 전 |
| Unity 실제 이벤트/성능 | 미실행 | 플러그인 미구현 |
| 브라우저 화면/접근성 | 미실행 | 앱 의존성 설치 전 |
| 시연/AI/배포 | 미실행 | 미구현·미배포 |

테스트 스크립트는 현재 단일 파일을 직접 실행하도록 변경했다. 이는 하위 프로세스 없는 Node 테스트이며 앱 빌드나 RLS 통합 테스트를 대체하지 않는다. 패키지 취약점과 resolved 버전 호환성은 설치가 가능해진 후 검사한다. 잠금 파일을 임의 작성하지 않았다.

다음 검증: 설치 성공 → lint/typecheck/build → 브라우저 확인 → 승인된 테스트 DB migration 및 supabase/tests/README.md 역할별 시나리오 → 실제 Unity 연동.

추가 재시도 (사용자 요청, 2026-12-05): 같은 npm install을 한 번 실행했으나 @supabase/ssr 다운로드가 ECONNREFUSED 127.0.0.1:9로 실패했다. 설치 상태에 진전이 없어 lint/typecheck/build는 반복하지 않았다. 현재 세션의 권한 상승 요청은 비활성화되어 있다.

두 번째 명시적 재시도 요청 (2026-12-05): 동일 설치 명령을 한 번 실행, 동일 ECONNREFUSED로 실패. 설치·빌드 검증 상태는 변함없다.

## 2026-12-06 실제 Unity 수집 HTTP 및 동시성 검증

- 실제 DevTrace Supabase에 004 적용 및 unity_ingestion.sql PASS는 사용자 SQL Editor 실행 결과로 확인했다.
- 실제 DB에 연결한 로컬 Next.js에서 미발급 토큰 401, 정상 토큰 동시 동일 UUID 2건은 HTTP 200 두 건 중 accepted 1건 및 duplicates 1건, 서로 다른 UUID 3건은 모두 HTTP 200 및 저장 성공. 프로젝트 ID와 source 주입은 각각 400이었다.
- 동일 연결의 폐기 RPC와 HTTP 수집 4건을 동시에 시작해 401, 200, 200, 401을 관측했다. 폐기 완료 후 별도 요청은 401이었다. 저장된 6행의 UUID가 성공 응답과 정확히 일치했고 모든 행의 연결 ID 및 system_auto 출처를 확인했다.
- 기존 빌드에서 미발급 토큰 사전 점검이 503이어서 데이터를 생성하기 전에 중단했다. 실제 .env.local로 시작한 개발 서버에서는 같은 점검이 401이었다. 배포 환경은 검증하지 않았다.
- 실제 만료 토큰 HTTP 검증은 전용 만료 fixture의 SQL Editor 입력 대기. private 스키마와 append-only 이벤트 삭제 권한은 일반 Data API에 없으므로 테스트 데이터 정리는 별도 관리자 SQL 실행 대기. 발급했던 활성 연결은 폐기 완료. 테스트 프로젝트 7514a3e1-828c-484f-a946-24f202cdc24e.

### 실제 만료 토큰 및 프로덕션 빌드 최종 확인

- 기존 프로덕션 서버 번들에서 E2E 모의 Supabase 주소 127.0.0.1:54329를 확인했다. NEXT_PUBLIC_SUPABASE_URL이 빌드 시 고정돼 실제 Supabase RPC에 도달하지 못했고 수집 API의 의존 서비스 오류 처리에서 503을 반환했다. 실제 .env.local로 최신 코드를 다시 빌드해 성공했다.
- 로컬 프로덕션 서버에서 실제 DB 연결 메타데이터로 테스트 토큰의 미폐기 상태와 만료 시각(2026-12-05 14:36:19 UTC)을 확인했다. 정상 형식의 새 이벤트 456ebfb9-ea76-413a-a723-e6d4fd002d61을 해당 토큰으로 POST /api/v1/events/batch에 전송한 결과 HTTP 401, 오류 코드 TOKEN이었다. 요청 완료 후 실제 development_events에서 해당 UUID를 조회한 결과 정확히 0행이었다.
- 요청한 HTTP 및 동시성 검증 전체 통과. 원격 테스트 데이터 정리는 02-cleanup.sql의 사용자 실행 확인 대기.

### 실제 테스트 데이터 정리 완료

사용자가 02-cleanup.sql을 실행한 후 실제 Data API에서 해당 프로필·프로젝트·연결 두 건·프로젝트 이벤트를 조회했고 모두 0행이었다. Auth Admin에서도 테스트 사용자 조회가 404 user_not_found였다. 비공개 토큰 해시와 한도 기록의 정리는 부모 연결의 부재 및 외래 키 제약으로 확인했다. 개발 이벤트 수집 API 단계를 종료했다.

## Unity Editor 패키지 첫 구현 및 검증 경계

Unity 6000.6.7f1의 설치된 어셈블리와 Roslyn으로 Editor 소스 컴파일을 확인했다. 별도 프로세스에서 LocalChecks로 Windows 자격 증명 쓰기·읽기·삭제, 타임스탬프 변경에 동일한 내용 해시 유지, 내용 수정 시 해시 변경을 확인했다. 임시 프로젝트에서 로컬 UPM 의존성을 지정하고 Editor 배치 실행을 시도했으나 라이선스 단계에서 No valid Unity Editor license found로 종료됐다. Editor 내 설치·창·이벤트 콜백, 리로드·재시작, Player 빌드, 실제 Unity 이벤트의 HTTP 요청·DB 저장, 재시도·중지 동작과 성능은 미검증이다.

동일 변경에서 저장소 lint, typecheck, Next.js 프로덕션 build도 통과했다. Unity C# 컴파일은 JSON 응답 역직렬화 필드에 대한 CS0649 경고 2건과 함께 성공했다.
