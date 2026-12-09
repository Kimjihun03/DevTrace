# 테스트 및 검증 결과

## 2026-12-09 외부 도구와 실제 Supabase 연결

- Codex 실모델 응답의 네이티브 Hook과 Claude Code의 루프백 모델 응답을 사용한 네이티브 Hook이 실제 Supabase에 각각 한 건씩 전송했고, 공개 집계가 Chromium에 표시됐다. Claude 실모델 요청은 사용량 또는 결제 관련 오류로 종료됐다.
- 실제 Gemini 요청 1회에 HTTP 201과 비공개 초안을 확인했다. 합성 Unity 이벤트는 실제 수집 API와 새로고침 없는 소유자 타임라인을 통과했다. Unity 격리 배치 실행은 라이선스 확인 단계에서 종료됐다. 사용자는 기존 라이선스가 활성화되어 있음을 확인했다. 실제 Editor 수집과 Claude 실모델은 미검증으로 유지했다.
- 테스트 계정·프로젝트·연결·이벤트·일지 잔존 0건, 실행 전후 56개 기존 테이블 해시 일치를 확인했다. [외부 도구 검증](EXTERNAL_TOOLS_VERIFICATION_REPORT.md)

## 2026-12-09 실제 Supabase 원격 통합 검증

- 승인된 DevTrace production의 임시 A/B와 익명 세션으로 로그인·갱신·로그아웃, 프로젝트·일지·댓글 격리, 탐색 커서, 이미지 교체·예약 만료·정리, 실제 Realtime 이벤트 권한을 확인했다. 실제 Supabase에 연결한 루프백 웹의 Chromium 인증과 이미지 바이트·권한을 확인했다.
- 두 실행에서 테스트 계정·프로젝트·Storage 객체·정리 대기열 잔존 0건을 확인했다. 후속 실행 전후 55개 테이블 해시, 기존 백업 기준 54개 테이블·309행과 대표 이미지 1개의 해시가 일치했다. [원격 통합 검증 결과](REMOTE_INTEGRATION_REPORT.md)

## 2026-12-09 원격 마이그레이션 적용 및 사후 검증

- 최신 원격 백업의 56개 테이블·330행, 카탈로그와 Storage 이미지 1개가 실제 격리 복원에 사용한 백업과 일치했다. 최신 백업 암호문 5개의 체크섬과 복호화를 확인했다.
- 승인된 DevTrace production에 022–026을 순차 적용했다. 원격 읽기 전용 검증에서 이력과 적용 SQL 26/26, 이력을 제외한 기존 테이블 55개·309행의 행 수와 해시, Storage 이미지 바이트 1/1이 일치했다. 기존 RLS·권한 보존, 신규 인덱스 4개 및 RPC와 정리 권한을 확인했다. 활성 예약과 정리 대기열은 0건이었다.
- 실제 A/B 통합 쓰기와 배포 환경 검증은 별도 단계다. [원격 마이그레이션 결과](REMOTE_MIGRATION_REPORT.md)

## 2026-12-09 외부 유입 경로 후속 점검

- Windows 프로세스·TCP·작업 스케줄러·포트 프록시를 읽기 전용으로 확인했다. 이 PC에서 DevTrace 서버, 공유 터널, 정리 작업은 관측되지 않았다.
- 원격 활성 예약·대기열·다른 비유휴 클라이언트는 각각 0건이었다. Vercel 배포 및 다른 기기의 쓰기 작업 부재는 확인하지 못했다. 신규 백업과 적용은 유입 차단·진행 요청 종료의 증거가 확보될 때까지 보류했다. [후속 점검](REMOTE_MIGRATION_REPORT.md#외부-유입-경로-후속-점검)

## 2026-12-09 원격 적용 직전 사전 점검

- DevTrace production의 원격 001–021과 후보 SQL 해시 21/21, 대기 파일 022–026을 읽기 전용으로 확인했다. 암호화 백업 9개 체크섬, DB 56/56 테이블, Storage 이미지 바이트 1/1가 기존 검증 백업과 일치했다.
- 조회 시점 활성 예약·대기열은 모두 0건이었다. 원격 웹 및 작업자의 유입 차단과 진행 중 요청 소진을 확인하지 못해 적용과 적용 후 검증은 수행하지 않았다. [원격 마이그레이션 보고서](REMOTE_MIGRATION_REPORT.md)

## 2026-12-09 원격 백업 및 격리 복원

- 원격 PostgreSQL 17.12에서 CLI 3.5.0 읽기 전용 카탈로그 조회와 단일 행 스냅샷을 실행했다. 56개 테이블 330행, 마이그레이션 이력 21개 및 Storage 버킷과 이미지 각 1개를 보관했다. 객체의 경로, 크기, MIME 및 체크섬을 대조했다.
- 격리 PostgreSQL 17.9에서 실제 백업을 복원해 56개 테이블 해시와 이미지 바이트 일치를 확인했다. 022–026 적용 후 같은 행 해시가 유지됐고 롤백형 SQL이 18/18 통과했다. 관리형 Auth·Storage API를 복구한 시험은 별도로 남아 있다.
- 사용자 전용 ACL 및 Windows DPAPI 암호화 파일 9개의 복호화·해시 비교를 통과했다. 원격 데이터 변경, 원격 복원과 실제 배포는 수행하지 않았다. [백업 및 복원 보고서](BACKUP_RESTORE_REPORT.md)

## 2026-12-09 최종 출시 후보

- Node 24.23.0에서 단위 17/17, lint·타입 검사·Next.js 프로덕션 빌드, 모의 Supabase 연결 Chromium 144/144가 통과했다. 격리 PostgreSQL 17.9 및 PGlite의 SQL은 각각 18/18, 마이그레이션은 26/26이었다.
- PostgreSQL에서 ±15:59 승인, ±16:00 및 +15:60의 22009를 확인했다. 수정 전 Chromium의 로컬 모의 API는 +16:00에 200을 반환했다. 수정 후 잘못된 오프셋은 400 CURSOR가 됐고 정상 UTC·오프셋, 윤년, 마이크로초와 동시각 UUID 순서 회귀를 통과했다.
- 원격 DevTrace는 읽기 전용으로 001–021 이력, 주요 RLS·GRANT, 비공개 버킷과 예약·대기열을 확인했다. 실제 Auth·Storage 통합과 복원 검증은 수행하지 않았다. [출시 준비 보고서](RELEASE_READINESS_REPORT.md)

## 2026-12-09 출시 전 안정화

- Node 26.13.0에서 `npm.cmd test` 17개, `npm.cmd run lint`, `npm.cmd run typecheck`가 통과했다. `npm.cmd run test:e2e`가 시작한 프로덕션 빌드와 로컬 서버에서 375·768·1440px Chromium 144/144가 통과했다. 모의 Supabase Auth·PostgREST·Storage를 연결했다. 기존 기준 129개에서 시나리오 5개와 실행 15개를 추가했다.
- 공식 배포 체크섬을 확인한 Node 24.23.0에서도 단위 테스트 17개, lint, 타입 검사, 독립 프로덕션 빌드, 최종 Chromium 144/144를 통과했다. 초기 전체 실행에서 Next.js 페이지 이동 알림까지 잡은 인증 오류 선택자를 수정하고 실제 본문 오류 문구를 확인하도록 강화했다.
- PGlite 0.6.1의 인메모리 PostgreSQL에 001–025를 순서대로 적용하고 `node scripts/test-isolated-sql.mjs`를 실행했다. SQL 18/18이 통과했다. 기존 17개 대비 일지 페이지네이션 1개를 추가했다. 두 격리 DB 실행에서는 최소 Auth·Storage 스키마를 사용했으며 실제 원격 HTTP와 적용된 RLS는 별도 검증 대상이다.
- 루프백 PostgreSQL 17.9에서 001–025와 전체 SQL 18/18을 다시 통과했다. 8개 동시 연결의 같은 사용자 예약 중 2개 성공·6개 `PT429`, 임대 만료를 재현한 후 10개 동시 재예약·해제 중 8개 성공·2개 `PT429`를 확인했다. 테스트 클러스터를 종료하고 정리했다.
- 동일한 로컬 브라우저·HTTP 픽스처에서 최초 일지 0·1·50건의 댓글별 RPC가 0·1·50회에서 0·0·0회로 감소했다. 변경 전 선조회 경로는 임시로 재현했다. 최초 댓글 펼치기에서 1회를 관측했다.
- 기존 정리 CLI 모의 HTTP 검증에서 삭제 실패 종료 1 및 미확정, 재실행 종료 0 및 1건 확정을 확인했다. DB에서는 5분 선점 기간과 재선점을 격리 SQL로 확인했다. 원격 SQL 적용과 실제 환경 쓰기·배포는 이번 실행에 포함되지 않았다. [결함별 증거](FINAL_RELEASE_FIX_REPORT.md)

## 2026-12-08 공개 프로젝트 상세

- 새 탭 회귀는 변경 전 기존 공개 화면에 탭이 없어 실패했다. 최종 변경 후 모의 Supabase를 연결한 로컬 Next.js와 Chromium 375·768·1440px에서 Playwright 전체 81건이 통과했다.
- 기본 커버, 외부 게임 링크, 30일 활동 및 DEMO 달력, 키보드 탭 이동, 공개 일지 댓글, 팔로우, 게시판 유형 네 가지·페이지네이션·답변, 탭 이동 중 비공개 피드백 입력 유지, 익명 및 공개 미리보기에서 비공개 내용 미노출을 확인했다. 소유자 대시보드 회귀도 통과했다.
- `npm.cmd test`, lint, 타입 검사, 프로덕션 빌드가 통과했다. [세 탭과 세 화면 폭의 캡처](../artifacts/ui-review/public-project/index.html)를 저장했다. 실제 Supabase의 브라우저 재검증과 외부 배포는 이번 실행에 포함되지 않았다.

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

## 2026-12-07 Unity Editor 실제 연동 및 수동 검증 완료

사용자가 실제 Unity Editor 플러그인 연동 및 수동 테스트 전체를 완료했다고 보고했다. 앞서 로컬 배치 실행에서 라이선스 문제로 확인하지 못한 수동 연동 단계는 사용자 확인을 근거로 종료한다. 이 기록에는 개별 케이스의 로그, HTTP 상태, DB 행 수 또는 Profiler 측정값을 추가하지 않았다. 이번 작업에서 테스트를 재실행하지 않았다.

## 2026-12-07 소유자 실시간 개발 타임라인

- Playwright Chromium desktop 1건 통과. 모의 Supabase REST 및 Realtime에서 초기 조회와 INSERT 중복 제거, 새로고침 없는 이벤트 표시, 연속 5건에 통계 요청 1건, 재연결 후 누락 행 복구, 다른 계정의 공개 프로젝트 상세에서 타임라인 숨김을 확인했다. 초기 테스트 픽스처의 WebSocket v2 프레임과 INSERT 열 메타데이터를 실제 클라이언트 형식에 맞춘 후 통과했다.
- Node 1건 통과. 중복 병합 및 PostgreSQL 마이크로초·동일 시각 ID 정렬을 검사했다. 샌드박스에서 격리 테스트 러너의 하위 프로세스 실행이 EPERM이어서 테스트 파일을 직접 실행했다.
- 격리 PGlite에서 마이그레이션 001–005와 development_timeline.sql을 실행했다. publication, GRANT, 공개 프로젝트의 소유자 격리, 일별 및 종류별 집계 검증이 오류 없이 완료됐고 롤백 후 이벤트는 0행이었다.
- 검증 빌드에서는 모의 설정을 사용했다. 005의 실제 Supabase 적용과 실제 Realtime 전달·권한·오프라인 복구는 검증 대기다.

최종 npm test 9건, lint, typecheck 및 Playwright가 시작한 Next.js 프로덕션 빌드가 통과했다.

## 실제 Supabase Realtime 채널 진단

실제 DevTrace에서 같은 프로젝트 UUID 필터로 비로그인 구독을 요청했다. WebSocket 채널은 SUBSCRIBED였지만 postgres_changes의 system 응답은 invalid column for filter project_id였다. 비로그인 Data API도 401 / 42501을 반환했다. 이 결과로 채널 연결과 Postgres Changes 등록 결과가 별개임을 확인했다.

타임라인에서 소유자 세션의 Access Token을 최초 join 전에 설정하고 postgres_changes의 system 성공 응답 후에 구독 완료 상태로 전환했다. Chrome의 기존 소유자 세션에서 실제 Supabase에 연결해 수정된 화면의 실시간 연결 상태와 DB 26건 대조를 확인했다. 사용자가 Unity 스크립트를 수정한 뒤 실제 DB에서 27행을 확인했다. 같은 Chrome 탭을 새로고침하지 않고 관측한 결과 오전 12:51:30 (KST) 스크립트 변경 기록이 첫 행에 표시됐고 일별 통계도 26건에서 27건으로 갱신됐다. lint, typecheck, 실제 환경 설정의 Next.js 빌드는 성공했다.

## 공개 동의 및 기본 개발 현황

- Chromium desktop 관련 E2E 3건 통과. 동의 없는 공개 등록 거절, 공개 UI 동의·비공개 전환, 비공개 전환 후 외부 집계 404, 연결 토큰 관리, 실시간 타임라인 회귀를 모의 Supabase에서 확인했다. 테스트 서버의 Next.js 프로덕션 빌드도 성공했다.
- PGlite에서 001–006 적용 후 security.sql, unity_connections.sql, unity_ingestion.sql, development_timeline.sql, public_development_overview.sql 다섯 건 통과. 동의 우회 차단, 기존 공개 상태 보존, 원본 권한 격리, KST 30일 및 수집 상태 제외, 철회 이력과 테스트 픽스처 롤백을 확인했다. 로컬 초기 실행에서 SQL 달러 인용과 권한 확인 방식을 수정했다. 전체 회귀에서 JWT 설정 재현을 기존과 신규 SQL이 사용하는 두 형태에 맞춘 뒤 통과했다.
- lint, typecheck, npm test 9건 통과. 당시 실제 Supabase 적용과 공개 현황 검증은 대기 상태였다.

### 006 실제 환경 적용 및 사용자 확인

사용자가 실제 Supabase에 006 마이그레이션을 적용하고 기본 개발 현황 자동 공개 기능의 실제 환경 테스트를 완료했으며 정상 동작을 확인했다고 보고했다. 이 결과로 공개 동의 및 기본 현황 단계를 마무리했다. 개별 케이스별 결과, SQL 실행 출력, 측정값은 보고되지 않았다. 이번 기록 갱신에서 테스트를 재실행하지 않았다.

## Unity 스크립트 식별자와 내용 상태 왕복

- Unity 6000.6.7f1 어셈블리를 사용한 C# 컴파일과 별도 Mono 실행에서 내용 해시 비교, 복제 식별자, 매핑 초기화·손상, 연속 왕복, 실패 시 쌍 저장 롤백, 배치 경계 및 동일 UUID 재전송 준비를 확인했다. JsonUtility 응답 필드 관련 기존 컴파일 경고 두 건이 있었다.
- PGlite에서 001–007 마이그레이션과 SQL 검증 6건 통과. 기존 필드 없이 발행한 이벤트, 쌍 중복 방지, asset_ref 누락 배치 롤백, 일반 활동 흔적과 재관측 집계 구분을 확인했다.
- 모의 Supabase를 사용한 Chromium E2E 2건, Next.js 프로덕션 빌드, lint, typecheck와 Node 테스트 9건 통과.
- 이 구현 검증 시점에는 실제 Supabase에 007을 적용하지 않았다. 이후 실제 Unity 전송 본문과 로컬 환경 재전송을 아래 별도 검증에서 확인했다.

## 실제 Unity HTTP 본문 및 응답 유실 검증

- Unity Editor 6000.6.7f1 배치 실행에서 저장소와 소스 해시가 같은 플러그인으로 합성 스크립트를 A → B → A 순으로 수정했다. 실제 UnityWebRequest를 loopback 검사 서버에서 수신했으며 script.changed와 script.content_revisited의 본문에 event_id, kind, occurred_at, asset_ref만 있는 것을 확인했다. asset_ref는 UUID였다.
- 두 종류의 실제 본문에서 합성 소스 표식, 파일명, 파일 경로, 원본 Unity GUID, 두 내용 상태의 해시 및 컴퓨터 사용자 이름이 검출되지 않았다. 검사 서버는 Authorization 헤더의 테스트 토큰 일치 여부만 검사했고, 요청 본문과 Unity 로그에서 토큰 값이 검출되지 않았다. 검사 로그에는 결과만 남겼다.
- 검사 서버가 001–007을 적용한 로컬 PGlite의 실제 ingest_unity_batch 함수를 실행해 변경과 대응 재관측이 커밋된 뒤 첫 응답을 전송하기 전에 소켓을 닫았다. Unity는 바이트 단위로 동일한 HTTP 본문을 다시 보냈다. 두 event_id 모두 duplicates로 반환됐으며 재시도 후에도 각 ID는 DB에 한 행씩만 있었다.
- 초기 임시 프로젝트의 패키지 경로 인코딩과 manifest BOM 문제는 패키지를 임시 경로에 복사하고 BOM 없이 manifest를 작성해 해결했다. Unity 종료 코드 0을 확인한 후 임시 서버, 프로젝트, 검사 코드 및 테스트 자격 증명을 정리했다.
- 이번 검사에서는 실제 Unity 전송과 운영과 동일한 수집 SQL 함수를 검증했다. 호스팅된 Supabase, 배포된 Next.js 경로, 원격 환경의 응답 유실 동작은 검증 범위에 포함하지 않았다.

- 수동 검증 대기 항목은 Editor 재실행·파일 이동·이름 변경 후 같은 UUID 유지, Unity에서 실제 복제 시 새 UUID 발급, 실제 매핑 초기화·손상 후 이전 UUID와의 연결 차단, 재시작을 동반한 미전송 큐 복구다. 앞선 C# 검사와 실제 HTTP 검증을 이 항목의 완료로 간주하지 않는다.
- 최종 배포 검증 항목은 호스팅된 Next.js 및 Supabase에서 저장 성공 직후 응답 유실을 재현하고 동일 event_id의 재전송 응답과 DB 행 수를 대조하는 것이다. 이번 문서 갱신에서 테스트는 다시 실행하지 않았다.

### 007 실제 환경 검증 사용자 보고

사용자가 실제 Supabase의 007 마이그레이션 적용과 검증 SQL 성공을 확인했다. 같은 스크립트의 식별자 유지, 서로 다른 스크립트 구분, 파일 이동·이름 변경, 내용 상태 왕복, 네트워크 오류 후 재전송을 확인했다고 보고했다. 실제 Unity 전송 본문의 민감정보 검사와 로컬 응답 유실 후 중복 방지는 위 실행 기록을 따른다. Editor 재실행, 복제, 실제 매핑 초기화·손상 및 재시작 후 미전송 큐 복구는 완료로 기록하지 않는다. 호스팅 응답 유실은 최종 배포 검증으로 유지한다.

## 008 서버 기반 반복 활동 패턴 분석

- PGlite에서 001–008 적용, SQL 검증 7건과 픽스처 롤백 확인. 네 규칙의 경계, 90% 정확 비교, 동일 시각, NULL 분리, 장기 지연 포함 및 시계 차이 제외, 관측 데이터와 버전 권한, 비공개 전환을 검사했다. 현재 DB가 실제 이벤트 테이블의 simulation 입력을 거부하는 것도 확인했다.
- Chromium desktop 공개 현황 E2E 1건 통과. 모의 Supabase로 공개 동의, 규칙 상태와 식별률 표시, 공개 JSON 집계 필드, 비공개 전환 후 404를 확인했다. lint, typecheck 및 Playwright의 Next.js 프로덕션 빌드도 통과했다.
- 합성 이벤트 60,000행의 단일 PGlite 측정에서 24시간 후보 1,295행 조회가 부분 인덱스 사용 시 94블록·1.196ms, 기존 인덱스만 있을 때 전체 스캔 2,311블록·9.876ms였다. 로컬 전체 분석 호출 벽시계 시간은 약 8ms였다. 실제 운영 부하 및 동시 수집 비용은 미검증이다.
- 008의 실제 Supabase 적용과 실제 공개 화면·집계·권한 동작은 검증 대기다.

### 008 실제 Supabase 및 웹 자동 검증

- 연결된 실제 DevTrace Supabase의 공개 프로젝트에서 분석 버전 1 응답을 확인했다. SQL Editor에 표시된 008 검증 결과는 PASS: pattern boundaries, privacy, clock handling and settings; fixtures rolled back이었다. SQL을 다시 실행하지 않았다. 이 검증에는 비공개 전환 후 공개 함수가 NULL을 반환하는 조건이 포함된다.
- 실제 Supabase 설정으로 npm.cmd run build 후 Next.js 로컬 프로덕션 서버를 실행했다. 모의 서버 없이 Playwright Chromium에서 공개 분석 기간, 식별률, 네 규칙 상태와 공개 API 200 및 no-store를 확인했다. 공개 응답에는 원본 이벤트 ID, 연결 ID, asset_ref와 토큰 해시 필드가 없었다. 실제 데이터의 집계 건수와 네 상태는 독립 계산과 일치했다.
- 비로그인 원본 REST 조회는 401 / 42501이었다. 새 임시 테스트 계정으로 실제 웹 로그인과 소유자 전용 원본 타임라인 비표시를 확인했다. 로그인한 비소유자의 원본 REST 조회는 0행이었다. 테스트 계정을 삭제한 뒤 user_not_found를 확인했고 검증용 로컬 서버를 종료했다.
- 브라우저 최초 두 시도는 PowerShell 파이프의 한국어 입력 인코딩 때문에 화면 선택자가 일치하지 않았다. UTF-8로 재실행해 통과했다. 테스트 자격 증명은 메모리에서 처리했고 브라우저 추적 파일을 만들지 않았다.
- 실제 웹의 공개→비공개 전환과 API 404는 미실행이다. 읽기 전용 점검에서 기존 비공개 프로젝트가 없었고, 사용 가능한 Data API 자격 증명에는 새 테스트 프로젝트를 삭제할 권한이 없어 테스트 프로젝트와 이벤트를 생성하지 않았다. 이 사례의 404는 기존 모의 웹 검증과 실제 SQL의 NULL 반환 검증을 각각 유지한다.

### Supabase CLI 이력 동기화 및 008 실제 검증 완료

- 기존 로컬 인증으로 Supabase CLI 3.5.0을 사용했다. 확인한 대상은 사용자가 개발·테스트용으로 지정한 DevTrace 프로젝트다. CLI의 production 표시는 해당 프로젝트의 기본 브랜치 표시이며 자동 적용 허용 범위는 이 프로젝트로 제한한다.
- 원격 이력이 비어 있음을 확인한 뒤 기존 001–008 SQL을 적용한 격리 PGlite 기준과 원격 PostgreSQL 17 카탈로그를 대조했다. 공개·비공개 스키마의 테이블, 컬럼, 제약, 인덱스, 함수, GRANT, RLS, 트리거와 publication이 일치했다. PostgreSQL 버전 간 NOT NULL 카탈로그 표현 차이는 컬럼 속성으로 대조했고, 대시보드의 자동 RLS 보호 트리거는 별도로 확인했다. 008 활성 규칙 초기값도 원격에서 일치했다.
- migration repair로 001–007, 이어서 이미 적용된 008의 이력만 applied로 기록했다. migration list에서 모두 일치했고 db push --dry-run은 upToDate: true, 대기 마이그레이션 0건을 반환했다. 기존 SQL은 재실행하지 않았다.
- CLI db query로 실제 DevTrace에서 development_patterns.sql의 롤백형 검증을 실행해 PASS를 확인했다. 실제 Supabase에 연결한 웹 서버와 Playwright로 임시 프로젝트의 비공개 404, 동의 없는 공개 422, 동의 후 공개 200 및 분석 버전 1 표시, 다시 비공개 전환 후 404를 확인했다. 테스트 프로젝트와 계정 삭제를 확인하고 임시 파일·서버를 정리했다.
- 008은 서버 집계 변경이므로 Unity 테스트는 재실행하지 않았다. 007 실제 Unity 결과와 미확인 수동 항목은 기존 기록을 따른다. 호스팅 응답 유실은 최종 배포 검증 항목에 남긴다.

## 009 선택 기록 및 개발 일지

- PGlite에 001–009를 적용해 롤백형 검증 SQL 8건을 통과했다. 처음 실행에서는 익명 역할 전환 후 테스트 JWT 주체가 남는 픽스처 오류를 발견해 올바른 익명 상태로 수정했다. lint·typecheck·Node 테스트 9건과 실제 Supabase 설정의 Next.js 빌드가 통과했다.
- Supabase CLI 3.5.0의 dry-run에서 009만 확인한 후 DevTrace 테스트 프로젝트에 적용했다. 원격 이력의 009와 selected_devlogs.sql의 PASS를 확인했다.
- 실제 DevTrace DB에 연결한 로컬 웹에서 Playwright로 인증, 무작위 기록 ID 거절, 선택한 기록의 종류별 건수 저장, 비공개 초안의 비로그인 조회 차단, 소유자 발행, 공개 응답에 원본 식별자 부재, 공개 해제를 확인했다. 합성 이벤트, 연결, 일지, 프로젝트, 계정을 정리하고 서버를 종료했다.
- 009에서 Unity 계약을 변경하지 않아 Editor 회귀는 실행하지 않았다. AI 생성과 외부 전송은 이번 검증 범위에 포함하지 않았다.

## 연속 구현 초기 검증

- 010 테스트 Supabase 적용. 실제 SQL과 Chromium에서 DEMO 표시, 활동 버튼, 별도 source 및 저장, 실제 집계 0건, 비로그인 요청 차단을 확인했다. 임시 프로젝트 계정을 삭제했다.
- 011 테스트 Supabase 적용 및 AI 초안 비공개·검토 권한·일일 3회 제한 SQL PASS. Gemini 제공자 모의 검증에서 종류별 건수만 전송됨과 허용하지 않은 응답 거부를 확인했다. 실제 Gemini 키 미설정으로 외부 요청은 미실행이다.
- 012 테스트 Supabase 적용 후 SQL에서 AI 활동 종류·UUID 중복 제거·폐기·실제 Unity 집계 비혼입을 확인했다. Hook 단위 검사에서 응답 유실 시 동일 UUID를 유지하고 이벤트 본문에 UUID만 포함하는 것을 확인했다. 실제 Codex·Claude Code에서 Hook을 등록하고 호출하는 검증은 아직 완료하지 않았다.

## 013–014와 통합 검증

| 환경 | 확인 결과 |
|---|---|
| 격리 PostgreSQL (PGlite) | 001–014 적용 및 롤백형 SQL 13개 PASS. |
| 실제 테스트 Supabase | dry-run 검토 후 010–014만 순차 적용했다. 롤백형 SQL 전체 13개 PASS. 최종 dry-run에서 대기 0건. 기존 마이그레이션은 재실행하지 않았다. |
| 모의 Supabase와 로컬 프로덕션 | Chromium 데스크톱·태블릿·모바일 전체 E2E 60개 PASS. 최종 홈 레이아웃 수정 후 관련 9개도 재통과했다. Node 테스트 11개, lint, typecheck 및 프로덕션 빌드 PASS. |
| 실제 Supabase와 로컬 프로덕션 | Chromium으로 로그인, 다른 계정과 비로그인 사용자의 비공개 조회 차단, 공개 전환·탐색·링크 소유권, 승인 전 비공개 일지·발행·공개 해제, 팔로우·취소, 댓글 등록·작성자 수정·소유자 삭제, 작성자·소유자만 피드백 열람, 세 뷰포트의 가로 넘침 방지를 확인했다. 최종 프로덕션 실행에서 데모 비활성화의 HTTP 404와 공개 탐색의 HTTP 200을 확인했다. |
| 실제 HTTP 수집 및 Realtime | Unity 수집 응답 전에 테스트 프록시 연결을 끊었다. 실제 응답 본문은 최초 UUID 수락, 재전송 UUID 중복으로 구분됐고 DB에 1행만 존재했다. 화면 새로고침 없이 소유자 타임라인에 수신했고 공개 집계에 활동일 1일이 반영됐다. |
| 실제 AI 도구 수집 | Codex·Claude Code용 Stop 스크립트를 임시 연결 토큰으로 각각 실행했다. 스크립트가 보낸 활동이 실제 Supabase 공개 집계에 도구별 한 건씩 반영됐고 출처 주입은 HTTP 400이었다. CLI 생명주기 확인은 아래에 별도로 기록했다. |
| Unity Editor와 실제 Supabase | Unity 6000.6.7f1 임시 프로젝트의 실제 스크립트를 A → B → A로 변경했다. 로컬 프로덕션 서버를 거쳐 실제 DB에 `script.changed` 두 건과 `script.content_revisited` 한 건이 같은 자산 식별자로 저장됐다. 임시 Editor 프로젝트, 연결 자격 증명과 DB 테스트 계정을 정리했다. |
| 민감정보 | Git에 보이는 파일을 대상으로 비밀 값 일치와 비밀 키·토큰 형식을 검사해 탐지 0건. 로컬 환경 파일과 CLI 임시 파일의 Git 제외를 확인했다. 브라우저에 실제 자격 증명을 담는 추적 파일을 만들지 않았다. |

환경 템플릿의 플래그 값을 비워 기존 무자격 증명 검사 기준을 유지했다. 초기 브라우저 실행에서 레이아웃의 중복 import와 변경 전 화면 문구를 찾던 반복 패턴 선택자를 수정했다. 패턴별 상태와 공개 권한 검증은 유지했다. 실제 통합 테스트는 첫 스크립트의 API 응답 기대 형식을 UUID 배열로 수정한 뒤 기능 검증을 통과했다. 정리 단계에서 참조 관계가 남아 있던 합성 데이터는 계정과 프로젝트 범위를 검증하고 관련 행을 참조 순서대로 삭제했다. 임시 웹 테스트의 계정·프로젝트 잔존 수는 0이다.

### 남은 확인

- Gemini 외부 요청과 네이티브 Codex 훅은 아래 최종 연동 결과에 기록했다.
- Chromium의 키보드 이동과 가로 넘침을 확인했으며 스크린리더 실기기 검증은 남아 있다.
- 배포 승인 후 Vercel 도메인에서 실제 이메일 인증 콜백, 큐 재전송과 실시간 반영을 재검증한다. 현재 응답 유실 검사는 로컬 Next.js 서버와 호스팅 Supabase 조합에서 수행했다.

### Claude Code 네이티브 훅

Claude Code 2.1.322를 격리 작업 폴더에서 실행했다. 모의 모델은 루프백으로 응답했고 네이티브 Stop 훅이 실제로 실행됐다. 같은 루프백의 수신기는 이벤트 UUID 하나만 든 본문을 한 번 받았다. 모델 제공자의 실제 API 호출은 없었다. 별도 실제 Supabase 전송 검증은 위 표의 결과를 따른다.

### Unity 재시작, 복제 및 오프라인 큐

- Unity 6000.6.7f1 임시 프로젝트에 현재 UPM 패키지를 설치했다. 첫 실행에서 로컬 테스트 프록시가 HTTP 503을 반환했다. 원본 수정과 Unity 복제 생성이 구분된 두 자산 식별자로 큐에 쌓였고 테스트 Supabase에 저장된 이벤트는 0건이었다.
- 두 번째 Editor 프로세스는 토큰을 다시 입력하지 않고 수집을 재개했다. 프록시를 정상 연결로 전환하자 이전 UUID별로 실제 Supabase에 한 행씩 저장되고 로컬 큐가 비었다. 수정한 원본은 이전 식별자를 유지했다.
- 세 번째 실행 전에 임시 로컬 설정에서 매핑 목록을 비웠다. 다시 수정한 원본의 이벤트에 새 식별자가 쓰였으며 이전 두 식별자와 일치하지 않았다. 임시 Editor 프로젝트, 자격 증명, DB 프로젝트와 계정을 정리했다.
- 최초 검사에서 복제 생성과 즉시 뒤따른 수정을 한 시나리오에 넣었더니 Unity 가져오기 순서에 따라 관측 건수가 달라졌다. 복제 생성 자체를 분리한 시나리오에서 원본과 복제의 ID, 재처리 UUID, 초기화 후 새 ID를 각각 확인했다.
- 실제 Supabase에서 읽기 전용으로 확인한 이번 Unity 임시 계정과 프로젝트의 잔존 수는 각각 0이다.

### 공개 탐색 접근성 회귀

탐색 드롭다운의 이름이 옵션 문구까지 포함되는 문제를 발견했다. 입력 필드와 라벨을 명시적으로 연결하고 Playwright 회귀를 추가했다. 모의 Supabase의 전체 Chromium E2E 63개, lint, 타입 검사, 프로덕션 빌드가 통과했다. 실제 Supabase에 연결한 프로덕션 빌드에서도 375·768·1440px의 접근성 트리, 키보드 본문 이동, 탐색 및 로그인 필드 이름과 가로 넘침 방지를 확인했다.

### Codex Stop 훅 등록

Codex CLI 0.174.0에서 훅 기능 활성화와 DevTrace 프로젝트 신뢰를 확인했다. 처음에는 프로젝트 훅 파일이 없었다. `.codex/hooks.json`에 `node integrations/ai/record-turn.mjs`를 실행하는 Stop 훅 한 개를 등록했다. Codex 앱 서버의 `hooks/list`가 프로젝트에서 이 항목을 활성 상태로 반환했고 설정 오류와 경고는 0건이었다. 기존 다른 훅 세 개는 그대로 뒀다. 새 훅의 개별 상태는 `untrusted`이므로 사용자 검토·신뢰 후 실제 응답 한 번에서 DB 저장 한 건을 확인한다.

### 실제 Gemini·Codex 최종 연동 및 회귀

- 실제 Gemini API와 테스트 Supabase를 연결한 로컬 프로덕션 빌드에서 스크립트 변경, Play Mode 진입의 종류별 건수로 초안을 생성했다. 동의 누락, 프로젝트에 속하지 않는 이벤트, 비로그인 요청을 거절했다. 정상 응답은 HTTP 201과 비공개 초안이었으며 비로그인에게 노출되지 않았다. 검토 표시 없이 공개하려는 요청은 거절됐고 소유자가 검토 후 발행한 일지는 공개 조회됐다.
- Codex 앱 서버에서 프로젝트 Stop 훅의 `trusted` 상태를 읽었다. Codex CLI 0.174.0의 실제 테스트 응답 한 번에 대해 루프백 프록시가 이벤트 UUID 하나만 든 요청 한 건을 실제 수집 API에 전달했다. HTTP 200, 해당 UUID의 비공개 DB 행 한 건, 공개 Codex 집계 1건을 확인했다. 별도 셸에서 훅을 수동 실행하지 않았다.
- `npm.cmd test` 11개, 모의 Supabase를 사용하는 전체 Chromium E2E 63개, lint, 타입 검사와 프로덕션 빌드가 통과했다. 실제 테스트 Supabase의 롤백 SQL 13개가 통과했고 마이그레이션 대기는 0건이었다.
- 현재 Unity Editor 소스를 해당 Editor의 Mono 참조로 컴파일해 `LocalChecks`를 재실행했다. 식별자·내용 상태·큐 쌍, 내용 해시, Windows 자격 증명 왕복과 삭제가 통과했다. 최초 컴파일 명령의 XML 참조와 구형 런타임 참조를 바로잡았다. Unity JSON 역직렬화 필드에 관한 기존 컴파일 경고 두 건은 남아 있다.
- 테스트 프로젝트, 일지, 이벤트, 연결 토큰, 임시 계정을 정리했다. 개발 Supabase 읽기 전용 확인에서 해당 임시 프로젝트·계정은 각각 0건이었다. Git에 보이는 경로 141개에서 키 형식이나 현재 비밀 값과의 일치는 없었다. 실제 배포 호스트의 이메일 인증·응답 유실 검증은 배포 승인과 독립 코드 검토 이후 진행한다.

### 2026-12-07 최종 독립 검토

- 시작 기준은 작업 트리 `master` / HEAD `b9cc416`이다. 변경 전 `npm.cmd test` 11/11 통과. 기존 변경·미추적 파일은 검토 대상에 포함했다.
- 격리 PGlite 0.6.1에 001–014를 적용한 뒤 강화한 두 검사는 각각 `Scheduled discussion visible`, `unsafe or incorrect AI overview`로 실패했다. 새 인스턴스에서 001–015를 적용한 뒤 `supabase/tests/*.sql` 13개가 모두 정상 종료했다.
- CLI 3.5.0 최초 실행은 샌드박스의 사용자 디렉터리 쓰기 제한으로 실패했다. 권한 승인 뒤 지정된 개발 프로젝트에서 001–014 일치와 dry-run 대기 015 한 건을 확인했다. 적용 뒤 `migration list`로 001–015 일치, 원격 `db query --file`로 ai_tool_activity.sql·community.sql의 롤백 후 PASS를 확인했다.
- 수정 후 `npm.cmd test` 11/11, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test:e2e` 63/63(Chromium 375·768·1440px, 모의 Supabase), 실제 개발 설정으로 다시 실행한 `npm.cmd run build` 통과. `npm.cmd audit --omit=dev`에서 알려진 취약점 0개. 검사 시점 Git 대상 파일 142개에서 검사한 로컬 비밀 값과의 일치 0개.
- 실제 Next 프로덕션 서버·테스트 Supabase·Playwright에서 임시 소유자 로그인 → 공개 동의 → AI 토큰 발급·활동 1건 수집 → 방문자 화면의 최근 수신 및 1건 집계 확인. 활성 토큰보다 최근인 폐기 이력 26개가 있어도 소유자가 화면에서 폐기할 수 있었고 이후 수집은 401. 비공개 전환 뒤 방문자의 현황 API는 404. 임시 계정과 프로젝트가 모두 삭제된 것을 읽기 전용 조회로 확인했다.
- Unity 6000.6.7f1의 컴파일러와 Mono로 현재 Editor 소스 및 LocalChecks를 실행했다. 첫 명령은 중복된 UnityEditor 참조로 컴파일 실패. 참조 범위를 수정한 뒤 스크립트 식별·왕복 관측·큐 재시도, 파일 해시, Windows 자격 증명 왕복·정리 PASS. JSON 응답 필드 CS0649 경고 2개. Editor 프로세스의 새 이벤트, Gemini 실제 호출, 네이티브 훅 재실행은 이번 회귀에 포함하지 않았다.
- 배포 도메인·운영 부하·백업 복원은 미검증이다. 판단과 기획 대비 누락은 [최종 검토](FINAL_REVIEW.md)에 있다.

### 2026-12-07 홈 로그인 상태 회귀

- 구현 전 Chromium에서 로그인 후 홈으로 돌아왔을 때 로그인 링크가 1개 남아 실패했다. 수정 후 모의 Supabase와 로컬 Next.js 프로덕션 서버에서 Chromium 데스크톱·태블릿·모바일 전체 66건이 통과했다. 홈 첫 요청에서 만료된 액세스 토큰 갱신과 쿠키 교체도 확인했다.
- 실제 개발용 Supabase와 로컬 프로덕션 서버를 사용한 Playwright Chromium에서 비로그인 홈의 로그인 링크, 로그인 후 홈의 링크 숨김, 로그인 주소 직접 접근 시 내 프로젝트로 이동, 로그아웃 뒤 링크 복원을 확인했다. 임시 Auth 계정 삭제 후 조회가 404임을 확인했고 서버를 종료했다.
- `npm.cmd test` 11건, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` 통과. 배포 도메인에서는 미실행이다.

### 2026-12-08 Gemini 비공개 초안 회귀

- 변경 전 실제 localhost의 Chromium에서 임시 소유자가 기록 두 건을 선택하고 Gemini 전송에 동의한 뒤 생성 버튼을 눌렀다. 첫 두 번은 Google이 수요 증가를 이유로 HTTP 503 `UNAVAILABLE`을 보냈고, 세 번째는 10초 타임아웃이었다. DevTrace는 세 경우 모두 502 `PROVIDER`로 응답했다. 네 번째는 Google 호출 전에 DevTrace가 429 `RATE_LIMIT` 및 `Retry-After: 60`을 반환했다. 같은 경로의 GET은 405였다.
- 기존 3.1 Flash-Lite의 별도 직접 요청에서 HTTP 200의 `STOP` JSON 배열을 기존 파서가 처리한 것도 확인했다. 재현한 최초 502는 성공 응답의 파싱 실패와 무관하다. 3.5 Flash-Lite는 새 구조화 출력 설정으로 종류 1개 및 6개 입력에 HTTP 200과 유효 배열을 반환했다. 종류 6개를 사용한 별도 요청에서는 실제 Gemini 503도 관측했다.
- 회귀 검사에 선택한 종류 이외의 정보 전송 금지, 응답 스키마, 여러 텍스트 조각 결합, 잘못되거나 잘린 응답 거절, 503 및 429 구분, 헤더·RetryInfo 처리, 시간 초과 분류를 포함했다. `npm.cmd test` 13건, `npm.cmd run lint`, `npm.cmd run typecheck`, 실제 개발 설정의 `npm.cmd run build`가 통과했다. 개발 Supabase의 롤백형 `supabase/tests/ai_devlog_drafts.sql`이 일일 한도와 검토 권한을 확인했다.
- 수정 후 실제 localhost 프로덕션 웹·개발 Supabase·Gemini를 연결한 Playwright Chromium에서 같은 버튼으로 세 번 HTTP 201을 받았다. 소유자 화면·API에서 비공개 AI 초안 세 건을 확인했고, 비로그인 목록 조회는 404였다. 네 번째 요청의 DevTrace 429는 `Retry-After: 76556`을 반환했다. UTC 자정까지 남은 시간과 10초 이내로 일치했고 사용자 화면의 초기화 시각·재시도 안내를 확인했다. 생성 경로의 GET은 405였다. 중단됐던 앞선 실행의 임시 픽스처를 포함해 생성한 프로젝트와 계정을 정리했다.
- Gemini 자체의 429는 실제 호출에서 관측되지 않았다. 제공자 429와 재시도 힌트 처리는 자동 단위 회귀로 확인했다. 배포 도메인에서는 미실행이다.
- 기존 웹 회귀 `npm.cmd run test:e2e --workspace @devtrace/web`는 모의 Supabase와 Chromium 데스크톱·태블릿·모바일에서 66건 통과했다. 변경한 파일 9개에서 로컬 Gemini 키와 Supabase 비밀 키의 일치 건수는 0건이었다.

### 2026-12-08 소유자 프로젝트 대시보드

- 구현 전 새 Playwright 회귀는 소유자 메뉴 여섯 개가 표시되는 검증에서 실패했다. 구현 후 `npm.cmd run test:e2e --workspace @devtrace/web` 69건이 통과했다. 실제 로컬 Next.js 프로덕션 서버와 모의 Supabase, Chromium 375·768·1440px를 사용했다.
- 키보드 메뉴 이동, 모바일 메뉴 자체의 가로 스크롤, 전체 페이지 가로 넘침 방지, 뒤로·앞으로 이동과 게임 링크 저장 후의 일지 입력 유지, 다른 메뉴에 있는 동안 실시간 삽입 수신과 구독 한 건 유지, Unity 토큰 발급 상태 유지와 전체 새로고침 후 원문 미표시, 공개 철회와 방문자 미리보기의 비공개 초안·피드백 제외를 확인했다.
- `npm.cmd test` 13건, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`가 통과했다. 여섯 메뉴를 각 화면 폭으로 캡처해 [검토 갤러리](../artifacts/ui-review/owner-dashboard/index.html)에 저장했다. 실제 Supabase 통합과 배포 도메인 검증은 이번 실행에 포함되지 않았다.

### 2026-12-08 소유자 개발 기록 필터와 스크롤

- 구현 전 회귀가 독립 기록 영역을 찾지 못해 실패했다. 최종 `npm.cmd run test:e2e --workspace @devtrace/web`는 로컬 Next.js 프로덕션 서버와 모의 Supabase에서 Chromium 375·768·1440px 전체 72건이 통과했다.
- 한국 시간의 시작일 포함·종료일 다음 자정 제외, 이벤트 종류·도구의 서버 필터, 실시간 이벤트의 동일 날짜 경계, 수신 시각·ID 커서, 결과 없음, 초기화, 중복 수신에도 새 기록 안내 한 건, 목록 위치와 상단 필터 위치 유지, 새 기록 보기 후 목록 맨 위 이동을 확인했다. AI 도구는 공개 집계가 있는 경우와 없는 경우를 모두 확인했다.
- `npm.cmd test` 13건, 웹 lint·타입 검사·프로덕션 빌드가 통과했다. [데스크톱](../artifacts/ui-review/timeline/timeline-desktop.png) · [태블릿](../artifacts/ui-review/timeline/timeline-tablet.png) · [모바일](../artifacts/ui-review/timeline/timeline-mobile.png) 화면을 저장했다. 실제 Supabase 통합 검증과 배포는 이번 실행에 포함되지 않았다.

### 2026-12-08 새 개발 일지 작성의 기록 선택

- Chromium 375·768·1440px에서 기록 선택 UI가 일지 작성 폼 안에 표시되고 개발 기록 탭은 기존 타임라인을 쓰는지 확인했다. 필터에 가려진 선택 유지, 수동 저장과 AI 생성 요청의 선택 ID 일치, AI 오류 시 선택 유지, 수동 저장 성공 후 초기화, 실시간 수신 시 스크롤과 새 기록 안내도 확인했다.
- 로컬 Next.js와 모의 Supabase를 사용한 전체 Playwright 72건, 단위 테스트 13건, lint·타입 검사·프로덕션 빌드가 통과했다. [데스크톱](../artifacts/ui-review/draft-composer/draft-desktop.png) · [태블릿](../artifacts/ui-review/draft-composer/draft-tablet.png) · [모바일](../artifacts/ui-review/draft-composer/draft-mobile.png) 화면을 저장했다. Supabase·Gemini 실환경과 배포는 이번 검증에 포함되지 않았다.

### 2026-12-08 개발 기록 메뉴 제거

- Chromium 375·768·1440px에서 메뉴 다섯 개, 개요의 전체 기록 보기와 기존 기록 주소, 다른 메뉴에 있는 동안의 실시간 구독, 일지 작성 기록 선택을 확인했다. 전체 Playwright 72건과 단위 테스트 13건, lint·타입 검사·프로덕션 빌드가 통과했다. 브라우저 검증에는 모의 Supabase를 사용했다. [최신 캡처](../artifacts/ui-review/owner-dashboard/index.html)

### 2026-12-08 데모 시뮬레이션 활동 달력

- 변경 전 격리 PostgreSQL에서 신규 함수 호출 실패를 확인했다. 016 적용 후 SQL 13개가 통과했다. `demo_mode.sql`은 오늘 관측 칸, 기존 실제 집계 0일, 공개 상태의 익명 집계 조회, 비공개 전환 후 미노출, 원본 접근 제한을 확인한다.
- 지정된 DevTrace 개발·테스트 Supabase에서 001–015의 일치를 확인했고, dry-run에 표시된 016 한 건을 적용했다. 이후 001–016 일치와 원격 롤백형 `demo_mode.sql` 통과를 확인했다.
- 실제 개발용 Supabase를 연결한 로컬 Next.js와 Playwright Chromium에서 데모의 스크립트 변경 실행으로 소유자 달력의 오늘 칸이 활성화되는 것을 확인했다. 방문자는 비공개 상태에서 404, 공개 동의 뒤 오늘 칸 활성, 공개 철회 뒤 404였다. 기존 실제 통계 API는 활동 0일을 반환했다. 임시 데모 프로젝트·계정을 정리하고 각각 0건·404를 확인했다.

## 2026-12-08 프로젝트별 개발자 게시판

- **격리 PostgreSQL** — PGlite 0.6.1의 새 DB에 001–017을 순서대로 적용했다. `project_board.sql`, `community.sql`, `selected_devlogs.sql`이 모두 PASS를 반환했다. 게시글·댓글의 소유자, 작성자, 제3자, 비로그인 권한, 프로젝트 공개 철회, 상태 변경, 동일 시각의 커서, 공유 요청 한도를 확인했다.
- **개발용 Supabase** — CLI 3.5.0으로 001–016의 일치와 기존 커뮤니티 한도·공개 설정 RPC 존재를 확인했다. dry-run에 017 한 건만 표시됐다. `production`으로 표시되는 개발 프로젝트의 기본 브랜치에 대한 사용자 추가 승인 후 017을 적용했다. 적용 이력 001–017이 일치했고, 위 롤백형 SQL 3개가 모두 PASS를 반환했다.
- **실제 Next.js 및 개발용 Supabase** — Chromium에서 비공개 프로젝트의 미리보기와 공개 전환, 유형 필터와 익명 상세, 해결·모집 종료 뒤 답변·댓글, 작성자 수정·삭제, 소유자 삭제, 게시글 수정·삭제 및 공개 철회 뒤 404를 확인했다. 일지 생성·공개, 기존 일지 댓글, 팔로우·취소, 비공개 피드백의 방문자 격리를 확인했다. 375·768·1440px 모두 가로 넘침이 없었다. 정리 시 일지가 프로젝트 FK를 참조해 첫 삭제가 거부됐고, 해당 임시 일지를 확인해 삭제한 뒤 프로젝트 0건과 임시 Auth 계정 두 개의 404를 확인했다.
- **로컬 웹 회귀** — Auth가 세션을 거절한 모의 환경에서 게시판 GET이 200을 반환하던 것을 재현했다. 기존 프로젝트 조회의 세션 검증을 사용하도록 변경한 뒤 401 및 `no-store`를 확인했다. 최종 `npm.cmd run test:e2e --workspace @devtrace/web` 78건, `npm.cmd test` 13건, lint, typecheck가 통과했다. 브라우저 회귀는 로컬 Next.js 프로덕션 빌드와 모의 Supabase에서 실행했다.
- **최종 실환경 빌드** — `npm.cmd run build`가 통과했다. 같은 빌드와 개발 Supabase에서 공지 12건을 최신순 10건·2건으로 조회했고, 모바일 화면에서 유형 선택·다음 페이지·상세 이동을 확인했다. 비공개 전환 후 게시글 API는 비로그인 404, 소유자 200이었다. 별도로 만든 임시 프로젝트는 0건, Auth 계정 조회는 404를 확인했고 검증 서버를 종료했다.
- **화면** — [소유자 데스크톱](../artifacts/ui-review/project-board/owner-desktop.png) · [태블릿](../artifacts/ui-review/project-board/owner-tablet.png) · [모바일](../artifacts/ui-review/project-board/owner-mobile.png) · [공개 데스크톱](../artifacts/ui-review/project-board/public-desktop.png) · [태블릿](../artifacts/ui-review/project-board/public-tablet.png) · [모바일](../artifacts/ui-review/project-board/public-mobile.png)
- 모의 Supabase의 Chromium 375·768·1440px 회귀 75건, Node 테스트 13건, lint·타입 검사·프로덕션 빌드가 통과했다. 외부 배포는 진행하지 않았다.

## 2026-12-08 프로젝트 대표 이미지

- **스키마** — 개발 Supabase에 이미지 열, Storage 버킷, 객체 정책이 없는 것을 읽기 전용으로 확인했다. PGlite 격리 DB에 001–018을 적용하고 대표 이미지·게시판·기존 커뮤니티 SQL을 통과했다. CLI dry-run에 018 한 건만 표시됐다. 적용 후 개발 DB 이력 001–018이 일치했고 원격 롤백형 `project_covers.sql`이 통과했다.
- **실제 Storage 및 권한** — 승인된 개발 DB와 실제 Next.js 프로덕션 웹에서 JPG·PNG·WebP 업로드와 WebP 응답, 5MiB 초과 413, 확장자 위조·SVG 415, 비로그인·다른 계정의 변경 거부를 확인했다. Storage 직접 업로드·서명 URL·목록을 통한 소유자 우회가 차단됐다. 개발 Storage SDK는 일반 사용자 다운로드에 404를 반환했지만, 같은 객체를 역할·작업을 명시한 SQL과 서버 계정에서 읽을 수 있었다. 웹 API는 방문자 권한으로 경로를 조회하고 서버에서 파일을 받은 뒤 현재 경로와 읽기 권한을 다시 확인한다. 공개 전환 뒤 익명 웹 조회 200, 비공개 전환 뒤 같은 주소 404, 소유자 200을 확인했다.
- **실패 복구 및 정리** — Storage가 허용하지 않는 파일을 거절하고 기존 이미지를 유지했다. 실제 DB의 동일 이전 경로에 대한 경합에서 먼저 완료된 교체가 남고 뒤처진 연결이 409를 반환했다. 이전 객체, 연결에 실패한 객체, 이미지 제거와 프로젝트 삭제 대상 객체가 Storage에서 없어지는 것을 확인했다. 임시 프로젝트 0건, 이미지 경로 목록 0건, Auth 계정 조회 404를 확인했다.
- **화면** — 실제 Storage와 Chromium에서 공개 상세·탐색·내 프로젝트·설정의 이미지 로딩을 확인했다. 공개 상세와 설정에서 375·768·1440px 가로 넘침이 없었다. [소유자 화면](../artifacts/ui-review/project-covers/owner-mobile.png) · [공개 상세](../artifacts/ui-review/project-covers/public-desktop.png)
- **로컬 회귀** — `npm.cmd run test:e2e --workspace @devtrace/web`의 최종 Chromium 84건이 통과했다. 모의 Storage에서 생성 후 실패 재시도, 드래그 앤 드롭, 로딩 실패의 기본 커버, 서버 조회 중 공개가 철회되는 경합을 확인했다. 대표 이미지 테스트의 탐색→상세 탐색 완료 조건을 보완한 후 전체를 다시 실행했다. Node 테스트 16건, lint, 타입 검사와 실제 개발 설정의 `npm.cmd run build`도 통과했다.
- **운영 조건** — 웹 응답 이후의 정리는 배포 프로세스가 중단되면 대기열에 남는다. DB에서 직접 프로젝트를 삭제하거나 남은 작업을 처리할 때는 `npm.cmd run cleanup:project-covers` 또는 이 명령의 `--watch` 모드를 사용한다. 실환경 검증 후 버킷 객체·임시 계정·대기열은 각각 0건이었고 정리 명령이 정상 종료했다. 배포 호스트의 5MiB 업로드 수용 여부와 정리 작업자 상시 실행은 배포 전 확인해야 한다.
## 2026-12-08 프로젝트 탐색 갤러리

- **개발 DB** — PGlite에 001–019를 적용하고 탐색, 기본 권한, 공개 개발 현황, 데모 SQL을 통과했다. 개발 Supabase의 이력과 dry-run을 확인하고 읽기 함수 019만 적용했다. 이력 001–019와 원격 롤백형 탐색 SQL의 PASS를 확인했다. 검사는 전체 검색 건수, 커서 경계, 장르 및 정렬, 데모와 실제 활동, 철회와 비공개 프로젝트 차단, 팔로워 합계와 커버 경로 반환으로 구성했다.
- **실제 공개 화면** — 로컬 웹과 개발 Supabase를 연결한 익명 Chromium에서 375px·768px·1440px 각각에서 공개 프로젝트 2개, 등록 이미지와 기본 커버, 공개 상세 이동, DEMO 제외, 결과 없음과 초기화를 확인했다. 실제 등록 건수로는 두 번째 페이지가 생성되지 않아 페이지 경계는 SQL과 Playwright 픽스처로 검증했다. [캡처 모음](../artifacts/ui-review/explore/index.html)
- **웹 회귀** — 모의 Supabase 기반 Playwright Chromium 90건 통과. 개발자명 검색, 장르·정렬·DEMO, 전체 건수와 커서, 로딩·오류·다시 시도, 대표 이미지 요청 실패 시 기본 커버 및 기존 상세·관리 화면을 확인했다. Node 테스트 16건, lint, 타입 검사 및 실제 개발 설정을 읽는 Next.js 빌드도 통과했다.
## 2026-12-08 내 프로젝트 목록

- **DB** — 격리 PGlite에서 001–020 및 소유자 목록·공개 탐색·기본 권한·데모 SQL을 통과했다. 승인된 개발 Supabase에서 dry-run에 020만 확인해 적용했다. 이력 001–020이 일치하며 원격 롤백형 SQL로 소유자·타인 및 익명·서비스 역할의 권한, 50개 제한, 실제·시뮬레이션 활동, 일지·팔로워 수, 도구별 토큰 상태와 수신 여부의 독립성을 확인했다.
- **웹 회귀** — 모의 Supabase 기반 Playwright Chromium 99건, Node 16건, lint, 타입 검사, 실제 개발 환경 설정을 읽는 Next.js 빌드가 통과했다. 375px·768px·1440px에서 공개·비공개·DEMO 필터, 기본 카드형과 목록형, 페이지 경계를 넘는 전체 건수, 보기 전환의 필터와 커서 유지, 등록과 관리·공개 미리보기 링크, 대표 이미지와 로딩 실패, 조회 로딩·오류·빈 상태를 확인했다.
- **실제 개발 데이터** — 로컬 웹과 개발 Supabase에서 임시 계정 2개를 사용했다. 375px·768px·1440px에서 전체·공개·비공개 건수, 실데이터 일지와 팔로워 집계, DEMO 활동 시각, 비공개 대표 이미지, 필터 및 공개·관리 화면 이동을 확인했다. 다른 소유자의 비공개 프로젝트와 대표 이미지 API는 404를 반환했다. 임시 계정, 프로젝트, 이미지와 기록은 정리했다. 50개를 넘는 페이지는 격리된 Playwright 데이터로 확인했다. [캡처 모음](../artifacts/ui-review/my-projects/index.html)
## 2026-12-08 메인 페이지

- **DB** — PGlite에서 001–021과 홈 게시글·기존 게시판·공개 탐색·권한 SQL을 검증했다. 개발 Supabase에서 dry-run에 021 한 건을 확인해 적용했다. 이력 001–021과 원격 롤백형 SQL PASS를 확인했다. 익명·소유자 기준 공개 동의와 비공개 범위, 최신 3개, 공지 제외, 전체 댓글 수를 검사했다.
- **실제 개발 데이터** — 기존 공개 프로젝트의 대표 이미지와 임시 검증 프로젝트·게시글을 사용해 375px·768px·1440px 로그인 전후 화면과 게시글 상세 이동을 확인했다. 비공개 프로젝트와 게시글 및 공지가 나타나지 않았으며 브라우저 콘솔 오류는 0건이었다. 임시 계정·프로젝트·게시글·댓글·시뮬레이션 기록을 정리했다. [화면과 모션 단계](../artifacts/ui-review/home/index.html)
- **모션** — Chromium에서 Hero의 20px 이동, 문구와 타임라인의 진입 순서, 1,200ms 종료를 확인하고 250ms·600ms·1,200ms 화면을 저장했다. Playwright에서 뷰포트 진입과 한 번만 등장하는 동작, 빠른 이동과 역방향 스크롤, 키보드 포커스, 모션 감소, JS 비활성화 및 지연, 가로 넘침과 레이아웃 이동, 카드 확대와 게시글 호버를 확인했다.
- **최종 회귀** — 모바일 헤더와 게시글 줄바꿈 조정 뒤 전체 Playwright 108건이 통과했다. Node 16건, lint, 타입 검사, Next.js 빌드도 통과했다.
## 2026-12-08 인증 및 프로젝트 등록

- **최종 회귀** — Playwright 120건, Node 테스트 16건, lint, 타입 검사, Next.js 빌드가 통과했다. 키보드 입력과 비밀번호 표시·숨기기, 불일치 제출 차단, 로그인 실패와 네트워크 오류, 이메일 안내와 인증 콜백, 로그인된 사용자 리디렉션, 등록 기본값·공개 동의 및 세션 차단을 포함했다. 대표 이미지 선택·미리보기·삭제·업로드 재시도, 중복 제출 방지, 기존 생성 ID를 사용하는 게임 링크 재시도, 모션 감소 및 폼 콘솔 검사도 포함했다.
- **실제 개발 환경** — 375px·768px·1440px에서 실제 Supabase Auth 및 로컬 프로덕션 웹을 연결했다. 잘못된 비밀번호, 인증 링크 교환, 인증 후 로그인 및 리디렉션, 동의 없는 공개 생성 차단, 비공개·공개 실제 프로젝트와 공개 DEMO 생성 및 관리 화면 이동을 확인했다. 실제 Storage에 등록한 비공개 대표 이미지는 소유자만 읽을 수 있었다. 임시 계정·프로젝트·이미지를 정리했다. 인증 링크는 테스트 계정에서 생성해 콜백을 검증했고 메일 배달은 검증 범위에서 제외했다. [캡처 모음](../artifacts/ui-review/auth-registration/index.html)
- **모바일 너비** — 첫 캡처에서 375px 페이지가 이미지 선택 영역의 자동 열 최소 너비 때문에 388px로 늘어나는 것을 확인했다. 등록 화면의 그리드 열을 조정하고 Chromium의 에뮬레이션 설정 너비를 직접 기준으로 삼는 회귀 검사를 통과했다.

## 2026-12-08 공통 상태 UI 및 일관성

- **Playwright 회귀** — 로컬 프로덕션 빌드와 모의 Supabase를 연결한 Chromium에서 375·768·1440px 총 129개 테스트 통과. 검색과 필터 초기화, 로딩과 조회 실패 구분 및 재시도, 프로젝트·개발 일지·커뮤니티 공백, 공개 방문 및 게시글로 로그인 후 복귀, 외부 복귀 주소 차단, 일지·게시글 작성 중 세션 만료 후 입력 보존을 확인했다. 탐색 카드의 스켈레톤 교체 전후 첫 행의 상단 위치 차이는 4px 이하였다.
- **화면과 접근성** — 세 너비에서 메인, 탐색, 공개 상세, 내 프로젝트, 소유자 개요와 일지 작성, 커뮤니티, 로그인·회원가입, 프로젝트 등록을 확인했다. 키보드 포커스와 Enter 이동, 모션 감소, 가로 넘침 및 콘솔 오류를 검사했다. 탐색 로딩 전환에 동일 검색 입력이 중복되던 문제는 단일 검색 폼과 독립적인 결과 로딩으로 수정했다. [페이지별 검토](UI_CONSISTENCY_REVIEW.md)
- **실제 개발 환경** — 세 너비에서 로컬 Next.js와 개발 Supabase를 연결해 탐색 공백과 초기화, 비로그인 방문자의 공개 일지·커뮤니티 공백, 비공개 피드백 로그인 경로, 소유자 작성 화면을 확인했다. 세션 쿠키 제거 후 실제 저장 요청이 401을 반환해도 일지 제목·본문이 유지됨을 확인했다. 검증용 프로젝트와 계정을 정리했다.
- **코드 및 산출물** — lint, typecheck, Node 테스트 16개, 개발 환경 설정을 사용한 Next.js 프로덕션 빌드 통과. PNG 51장의 너비를 확인했다. [Chromium 화면 캡처](../artifacts/ui-review/ui-states/index.html)
- **검증 범위** — 세션 만료 시 저장 전 입력은 열린 작성 탭에 유지된다. 최종 독립 코드 검토, 전체 보안 검증과 외부 배포는 다음 단계다.
