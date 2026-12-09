# DevTrace 출시 준비 보고서

2026-12-09 KST. 출시 후보 제품 코드는 `dc41c0789b6f85576be3e37108110a8fd78d81a8`에 고정했다. 이후 DevTrace 원격에 022–026을 적용했고 A/B 통합 검증과 외부 도구 검증을 진행했다. 이번 푸시 준비에서는 기록과 Git 비교만 갱신했다. [원격 마이그레이션](REMOTE_MIGRATION_REPORT.md) · [실제 통합](REMOTE_INTEGRATION_REPORT.md) · [외부 도구](EXTERNAL_TOOLS_VERIFICATION_REPORT.md)

## 판정

| 범위 | 판정 | 근거 |
| --- | --- | --- |
| 로컬 출시 후보 확정 | **GO** | Node 24 전체 회귀와 격리 PostgreSQL의 오프셋·SQL·마이그레이션 검증을 통과했다. |
| Git 저장소 준비 | **GO** | 후보와 후속 보고서를 로컬 커밋으로 관리한다. 푸시 실행에는 별도 사용자 승인이 필요하다. |
| 원격 마이그레이션 | **GO · 적용 및 사후 확인 완료** | 001–026 원격 이력과 SQL 26/26, 기존 데이터 및 이미지 해시, RLS와 새 RPC 권한이 일치했다. [적용 보고서](REMOTE_MIGRATION_REPORT.md) |
| 실제 Supabase 통합 검증 | **GO · 확인한 범위** | 실제 A/B Auth·PostgREST·Storage·Realtime 검증과 테스트 데이터 정리를 완료했다. 실제 이메일 확인과 전체 관리형 서비스 복구는 미검증이다. [통합 보고서](REMOTE_INTEGRATION_REPORT.md) |
| 제한된 로컬 과제 시연 | **GO** | 실제 Supabase, Codex Stop, Gemini 초안과 Claude Code 네이티브 Hook의 모의 모델 경로를 확인했다. |
| 전체 실제 도구 시연 및 Vercel 시연 배포 | **CONDITIONAL GO** | 실제 Unity Editor 및 Claude 실모델은 미검증이다. Vercel 연동·환경과 실제 배포 검증은 별도 단계다. |
| 일반 공개 운영 준비 | **NO-GO** | 복구 검증, 정기 정리와 경보, 데이터 보존·삭제, 부하·비용 및 장애 대응이 남아 있다. |

## 잔여 Low와 최종 회귀

PostgreSQL 17.9에서 `Z`, 정상 분 단위 오프셋 및 경계 `+15:59`·`-15:59`는 허용됐다. `+16:00`, `-16:00`, `+15:60`, `+23:59`는 모두 `22009`였다. 수정 전 로컬 모의 API는 `+16:00`에 200을 반환해 새 단언이 실패했다. `apps/web/src/lib/devlogs.ts`에서 기존 `Z` 또는 `±HH:MM` 형식의 범위를 제한해 일지 쿼리를 보내기 전에 400 `CURSOR`로 응답한다. 달력, 윤년, UUID 검증과 입력 원문의 6자리 소수초를 유지했다. PostgREST는 PostgreSQL 시간 문자열 표현을 사용한다. 실제 호스팅 PostgREST 왕복은 후속 검증 항목이다. [PostgREST 시간 타입](https://docs.postgrest.org/en/stable/how-tos/working-with-postgresql-data-types.html#timestamps)

| 환경 | 명령 및 결과 |
| --- | --- |
| Node 24.23.0 | `npm.cmd test` 17/17, `npm.cmd run lint`, `npm.cmd run typecheck` 종료 0 |
| 로컬 프로덕션 웹·모의 Supabase | `npm.cmd run test:e2e`의 프로덕션 빌드 및 실행, Chromium 144/144. 데스크톱·태블릿·모바일 48개씩. 기존 일지 시나리오 1개의 양·음수 경계, malformed 형식, UTC 및 정상 오프셋 단언을 보강했다. 테스트 건수 변화는 없다. |
| 격리 PGlite 0.6.1 | `node scripts/test-isolated-sql.mjs`, 마이그레이션 26/26, SQL 18/18 |
| 격리 PostgreSQL 17.9 | `node scripts/test-postgres-r2.mjs`, 마이그레이션 26/26, SQL 18/18, RPC 음성 대조군 7/7, 예약 만료 경합과 021·025 업그레이드 통과. 별도 `timestamptz` SQL 매개변수로 오프셋과 마이크로초를 실측했다. |
| 실제 원격 | DevTrace의 022–026 적용 및 읽기 전용 사후 확인, 실제 A/B 계정 인증·Storage·웹 통합 검증을 완료했다. [실제 통합 보고서](REMOTE_INTEGRATION_REPORT.md) |

## 후보 커밋과 제외 범위

커밋은 검증한 앱과 테스트·동결된 기존 보고서를 먼저 고정하고, 정확한 후보 SHA를 기록하는 이 보고서는 후속 문서 커밋에 넣는다. 출시 입력은 첫 번째 커밋이다.

- 브랜치 `master`, 후보 SHA `dc41c0789b6f85576be3e37108110a8fd78d81a8`, 메시지 `Prepare DevTrace release candidate`. 후보 커밋은 140개 경로를 포함한다. 이후 출시 준비 및 검증 문서 커밋은 배포 코드를 바꾸지 않는다.
- 포함 범위는 Next.js 앱, 기존 Unity Editor 패키지와 Codex·Claude Code 연동, 마이그레이션 001–026, SQL·단위·Playwright와 격리 검증 스크립트, README 배포 안내·환경 예제·잠금 파일, 기존 검토 및 운영 문서다.
- 실제 환경 파일, 키·계정 자격 증명, 임시 DB·로그, 의존성·빌드·테스트 캐시는 대상에서 제외했다. `artifacts/ui-review/`의 이미지·HTML 267개는 로컬 리뷰 출력으로 남겼다. 기존 보고서의 해당 이미지 링크는 로컬 작업 트리에서 열 수 있다.
- 스테이징된 후보 파일 140개의 전체 내용을 알려진 비밀 패턴과 로컬 환경 자격 증명 일치 여부로 확인했다. 검출 0건이며 실제 값은 출력하지 않았다. 테스트의 합성 Supabase 자격 문자열은 모의 서버 전용이다. 스테이지 공백 검사에서 기존 025의 파일 끝 빈 줄 한 건을 확인해 마이그레이션 보존 조건에 따라 유지했다.

## 원격 Supabase 최초 사전 점검 기록

이 절의 001–021 이력은 적용 전 시점이다. 현재 이력은 001–026이며 기존 행과 Storage 이미지 해시 및 새 권한을 사후 대조했다. [원격 마이그레이션 결과](REMOTE_MIGRATION_REPORT.md)

- 연결 대상은 **DevTrace**(`zcbrkigurdaquqjclreh`), 리전 `ap-northeast-1`, CLI 분류 **production**, 관리 상태 `ACTIVE_HEALTHY`였다. 인증 사용자·비데모 프로젝트·대표 이미지 객체가 존재한다. 실제 이용 트래픽과 소유자의 운영 구분은 미확인이다. 전환 전 대시보드의 Auth·API·Storage 트래픽과 운영 담당자 확인이 필요하다.
- 원격 001–021, 로컬 001–026이다. 이력에 저장된 SQL과 로컬 파일은 공백·세미콜론을 제거한 해시 **21/21 일치**했다. 예상 밖 버전은 없었다. 비교는 이력의 정규화 본문과 조회한 주요 카탈로그를 대상으로 했다.
- `projects`, `devlogs`, `development_events`, `community_messages`, `project_board_posts`, 정리 대기열 및 Storage 테이블 RLS가 활성화되어 있었다. 조회한 일지·커뮤니티·탐색·커버 RPC는 빈 `search_path`를 가진 `SECURITY DEFINER`였다. 커버 변경과 정리 선점은 서비스 역할, 댓글 변경과 발행은 authenticated, 공개 탐색 및 조회는 anon/authenticated에 실행 권한이 있었다. 원본 이벤트는 소유자 조회 정책이었다.
- `project-covers`는 비공개 WebP 전용, 객체 한도 5,242,880바이트였다. 조회 정책은 현재 연결된 경로의 공개 프로젝트 또는 소유자와 Storage 다운로드 작업을 함께 검사한다. 조회 시점 활성 예약·대기열·준비 작업은 각각 0건이었다.

## 백업과 운영 영향

이 절은 적용 전 계획과 운영 영향 분석을 보존한다. 실제 원격 데이터와 Storage 객체를 격리 PostgreSQL에 복원했고, 적용 직전 최신 사본이 그 복원에 사용한 데이터와 일치했다. 관리형 Auth·Storage·Realtime 복원과 다른 Windows 계정 또는 기기에서의 DPAPI 복호화는 미검증이다. [백업·복원 결과](BACKUP_RESTORE_REPORT.md)

CLI 백업 목록에서 조회 가능한 물리 백업이 **0건**이고 PITR은 비활성 상태였다. WAL-G 플래그는 활성 상태였지만 복구 지점은 확인되지 않았다. 프로젝트와 조직은 일치했고 CLI 응답에는 요금제가 표시되지 않았다. 적용 승인 전에 대상 조직의 Billing과 Database Backups에서 실제 요금제·복구 지점·보존 기간·복구 소요 시간과 권한을 확인한다. 기존 복구 지점이 없으면 승인된 별도 절차로 스키마·데이터·Auth·권한을 복구할 수 있는 사본을 확보하고 격리 환경에서 복원을 리허설한다. DB 백업에 Storage 객체 본문은 포함되지 않으므로 버킷 정책·메타데이터·참조 경로·객체 본문을 함께 복구할 방법과 검증 결과가 필요하다. 이번 작업에는 복원·복제·유료 기능 변경이 포함되지 않았다. [Supabase 백업과 Storage 범위](https://supabase.com/docs/guides/platform/backups)

| 순서 | 파일 및 범위 | 예상 영향 |
| --- | --- | --- |
| 022 | `202612090022_devlog_pagination.sql` · 공개/초안 페이지 인덱스 및 발행·철회 RPC | 일반 `CREATE INDEX`가 devlogs 쓰기와 충돌할 수 있으므로 검증한 변경 창 사용 |
| 023 | `202612090023_project_cover_admission.sql` · 비공개 한도 테이블, 예약 소유자 열과 인덱스, 서비스 RPC 래퍼 | 대기열 `ALTER TABLE` 잠금, RPC 교체. 업로드와 직접 호출 소진 필요 |
| 024 | `202612090024_scheduled_devlog_comments.sql` · 예약 일지 댓글 접근 | 댓글 RPC 정의 교체 |
| 025 | `202612090025_gallery_missing_cursor.sql` · 탐색 커서 소실 응답 | 탐색 RPC 정의 및 실행 권한 재선언 |
| 026 | `202612090026_cover_attach_expiry.sql` · 두 행 잠금 후 현재 시각으로 만료 판정 | 내부 함수 정의 교체. 공개 RPC·테이블 계약 유지 |

구 웹은 새 DB에서도 기존 예약·연결 인자를 사용할 수 있지만 새 한도와 만료 규칙의 영향을 받고, 구버전이 025의 커서 소실 안내를 표시하는지는 구 웹에 따라 다르다. 새 웹은 021의 커버 release·권한·탐색 응답과 완전히 호환되지 않으므로 DB를 먼저 적용한다. 실제 변경 창에는 활성 트랜잭션과 잠금 대기 시간을 확인하고, 각 파일의 적용·이력·권한 확인 후 다음으로 진행한다. 실패하면 후속 버전과 배포를 중단한다. 실패한 파일의 트랜잭션과 이미 커밋된 선행 버전을 구분하고 실제 DB 상태를 기록한다. 임의로 이력을 수정하거나 준비되지 않은 복원을 실행하는 대신 검증된 복구 수단과 승인된 보정 변경을 선택한다.

## R2-02 전환 당시에 사용한 절차

1. 후보 SHA, 정확한 대상과 운영 영향, 복구 증거 및 별도 DB 적용 승인을 확인한다. 현재 업무 트래픽을 확인하고 승인받은 변경 창을 잡는다.
2. 실제 웹 진입점에서 이미지 PUT과 DELETE를 일시 차단할 방법을 담당자와 확인한다. 연결된 호스트의 승인된 요청 제어 또는 기존 웹의 유지보수 조치를 사용하고 우회 가능한 호스트·직접 서비스 호출·업로드 및 재시도 작업자도 중지한다. 외부 요청의 차단 응답과 내부 작업자 정지를 직접 확인할 통제 수단이 없으면 진행을 보류한다.
3. 웹·Storage·작업자 로그에서 기존 업로드, attach, 재시도 요청이 끝났음을 확인한다. DB 집계는 아직 예약 전인 요청을 보여 주지 않는다. 차단을 유지하고 아래 집계를 적용 직전에 다시 실행한다. 활성 예약이 1건이라도 있거나 진행 상태가 불명확하면 중단하고 자연 만료 또는 안전한 정상 완료를 기다린다.

```sql
select count(*) filter (where upload_until > clock_timestamp()) as active,
       max(upload_until) filter (where upload_until > clock_timestamp()) as last_active_expiry,
       count(*) as queued,
       count(*) filter (where ready_at <= clock_timestamp()) as ready
from private.project_cover_cleanup;
```

4. 미연결 객체·현재 참조·대기열을 운영 집계로 검토한다. 임의 삭제 없이 일반 유예와 선점·재시도 절차를 적용한다. [대표 이미지 정리 런북](COVER_CLEANUP_RUNBOOK.md)
5. 별도 승인 후 적용 대상 목록을 다시 조회한다. 021 대상은 022 → 023 → 024 → 025 → 026이다. 이미 025인 승인 대상에는 026만 적용한다. 예상 밖 버전·카탈로그·잠금·데이터 위험이 발견되면 중단한다.
6. 적용 이력, 예상 테이블·인덱스·함수 서명·검색 경로, RLS와 역할별 GRANT를 확인한다. 새 웹을 후보 SHA로 통제된 환경에서 기동하고 다음 통합 검증을 먼저 한다.
7. 검증이 성공하면 별도 푸시 및 배포 승인을 받는다. 연결된 Vercel의 Git 설정에서 Production Branch와 Preview 배포를 확인하고 DB 이전에 신규 웹이 자동 배포되지 않도록 승인된 배포 차단 절차를 검증한다. 푸시 후 Vercel의 대상 SHA와 설정을 대조하고 배포 환경에서 대표 이미지 동작을 확인한 뒤 업로드를 재개한다. [Vercel GitHub 배포](https://vercel.com/docs/git/vercel-for-github)

## 실제 Supabase 통합 검증 계획

외부 도구 후속 검증에서 실제 Codex·Gemini와 Claude Code 네이티브 Hook의 원격 수집을 관측했다. 사용자는 Unity 라이선스가 이미 활성화됐다고 확인했다. 격리 배치 실행에서 라이선스 인식이 실패한 원인과 실제 Unity Editor 수집, Claude 실모델 응답은 미검증으로 유지한다. [외부 도구 검증 및 시연 판정](EXTERNAL_TOOLS_VERIFICATION_REPORT.md)

2026-12-09 후속 검증에 한해 사용자가 기존 DevTrace `zcbrkigurdaquqjclreh`에서 합성 A/B 계정·프로젝트·이미지를 생성하고 정리하는 예외를 승인했다. 실제 결과와 과제 시연 판정은 통합 검증 보고서를 따른다. [원격 통합 검증 결과](REMOTE_INTEGRATION_REPORT.md)

운영과 분리한 승인된 프로젝트와 전용 메일함의 A(소유자), B(일반 사용자), 익명 세션을 사용한다. 검증 실행별 프로젝트와 객체 접두사 및 생성한 ID를 기록하고, 테스트 데이터만 승인된 삭제 경로로 정리한다. 삭제 지원이 없으면 격리 인스턴스의 폐기 절차를 미리 승인받는다. 기존 사용자 데이터와 자격 증명은 검증 범위에서 제외한다.

| 경로 | 확인할 증거 |
| --- | --- |
| Auth | 실제 이메일 PKCE 콜백, 로그인·로그아웃, 액세스 토큰 만료·갱신, refresh 폐기 이후 재로그인과 보호 경로 차단 |
| 프로젝트·일지·커서 | A 생성 및 공개/비공개 전환, B·익명 접근 경계, 공개 발행과 개별 철회, 철회 후 댓글 직접 조회 차단, PostgREST 마이크로초·오프셋 및 커서 왕복 |
| 대표 이미지 | A 정상 업로드·교체·삭제, B 쓰기 거절, 비공개 전환 후 이미지 차단, 소규모 경계 요청으로 사용자별 슬롯·만료·정리 선점 확인 |
| 커뮤니티 | A·B의 게시글·댓글 권한과 익명 조회, 팔로우 전환, 비공개 피드백이 작성자·수신자에게만 표시 |
| 연동 | Unity Editor에서 A 프로젝트 실제 이벤트 한 건 발행과 웹 Realtime 수신, Codex·Claude Code Hook 각 한 건과 중복 처리 |
| Gemini | 호출 및 무료 범위를 별도 확인·승인한 뒤 합성 입력 최소 1건. 서버 제한과 응답을 확인하고 키·원문을 기록하지 않는다. |

## Vercel 준비와 운영 보류

저장소에서 로컬 Vercel 연결 메타데이터와 GitHub Actions 배포 워크플로를 찾지 못했다. 공개 GitHub 커밋 상태 요청은 404였고, Vercel 계정의 실제 연결과 자동 배포 설정은 확인하지 못했다. 푸시 전에 대시보드에서 Git 연결, 프로덕션 브랜치와 Preview 자동 실행을 직접 확인하고 DB 적용보다 앞서 새 웹이 배포되지 않도록 통제한다.

- 저장소 기준 Next.js, Root Directory `apps/web`, 루트 밖 workspace 소스와 `package-lock.json` 사용, Node 24.x다. Install/Build는 모노레포 자동 감지 기본값을 우선 확인하고 로그에서 루트 잠금 파일과 웹 빌드를 사용했는지 검증한다. 재현 명령은 루트의 `npm ci`와 `npm run build`다. [Vercel 모노레포](https://vercel.com/docs/monorepos)
- 공개 가능한 변수는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`다. `SUPABASE_SECRET_KEY`와 선택형 `GEMINI_API_KEY`는 서버 전용이다. `APP_ORIGIN`은 끝 슬래시 없는 해당 HTTPS origin이며 Supabase Site URL 및 정확한 `/auth/confirm` Redirect URL과 맞춘다. `DEVTRACE_DEMO_ENABLED`와 `DEVTRACE_GEMINI_FREE_TIER`는 서버 설정이다. 시연에서 외부 AI는 승인 전 비활성으로 두고, 활성화 전에 DB의 사용자별 제한과 제공자 측 무료 할당·비용 한도를 확인한다. [Supabase Auth Redirect URL](https://supabase.com/docs/guides/auth/redirect-urls)
- 업로드 원본은 앱 4 MiB, 변환 객체는 버킷 5 MiB이며 Vercel 기본 함수 요청 한도는 4.5 MB다. Sharp는 Node 런타임에서 실제 배포 바이너리 로드와 WebP 변환을 점검한다. 앱의 Sharp 15초와 브라우저 업로드 45초 제한이 있으므로 함수 실행 한도와 저장소 요청을 포함한 정상 지연이 맞는지 실제 배포 설정 및 통합 검증에서 확인한다. [Vercel 함수 한도](https://vercel.com/docs/functions/limitations)
- FR-09는 **DEFERRED**다. 제한 시연에는 기존 수동 정리 런북을 적용한다. 일반 공개 운영 전 정기 작업·실제 경보 수신, DB와 객체 복원 리허설, 데이터 보존·삭제, 대표 소규모 부하·비용 확인과 운영 장애 대응 책임을 확정한다.

## GitHub 푸시 준비

- GitHub `Kimjihun03/DevTrace`의 기본 브랜치는 `master`다. 읽기 전용 `git ls-remote --symref origin HEAD refs/heads/master`에서 `898c5913b31dc427195581d3fa08bdcbb215c2c0`를 확인했다. 이 SHA는 로컬 푸시 후보의 조상이다.
- 문서 갱신 직전 원격 대비 로컬은 앞선 2개, 뒤처진 0개였다. 푸시 전 검사에서 기존 두 커밋이 새로 전달하는 블롭 141개와 후속 Markdown 문서 8개를 알려진 키·토큰 형식 및 로컬 환경 자격 증명 일치 여부로 대조했다. 검출은 0건이었다.
- `artifacts/ui-review/` 267개, 실제 환경 파일, 로컬 백업과 테스트 산출물은 푸시 대상에서 제외한다. 출시 후보 이후의 변경은 문서에 한정한다.
- 푸시 전에 사용자 승인을 받고 원격 `master`가 여전히 로컬 HEAD의 조상인지 재확인한다. 이전 사용자 확인에서 실행 중인 DevTrace 배포·프리뷰는 없었다. 현재 Vercel Git 연결이나 자동 배포 설정은 직접 확인하지 못했으므로, 승인된 푸시가 외부 배포를 유발하지 않는지도 함께 확인한다.
- 실행 대상은 `git push origin master`다. 현재 단계에서 GitHub 쓰기와 Vercel 배포는 수행하지 않았다.
