# 데이터베이스 설계

`supabase/migrations/202612050001_initial.sql`과 `202612050002_project_creation.sql`은 **미적용·DB 실행 미검증** 상태다. 운영 DB에 바로 실행하지 않는다. Data API 활성화, 테이블 자동 GRANT 비활성화, 자동 RLS 활성화 설정을 유지하며 SQL에서도 명시적으로 권한을 선언한다.

## 초기 테이블과 권한

| 테이블 | 용도 | anon | authenticated | service_role |
|---|---|---|---|---|
| profiles | 공개용 이름/소개만; 이메일 없음 | SELECT | SELECT, 본인 INSERT/일부 UPDATE | SELECT/INSERT/UPDATE |
| projects | 이름/소개/장르/상태/소유자/공개 여부 | 공개 SELECT | 공개 또는 본인 SELECT, 본인 일부 UPDATE; 생성은 인증 RPC만 | SELECT/INSERT/UPDATE |
| project_connections | 프로젝트/도구/폐기 시각, 비밀 없음 | 없음 | 소유자 SELECT | SELECT/INSERT/UPDATE |
| private.connection_secrets | SHA-256 토큰 해시/만료 시각 | 없음 | 없음 | SELECT/INSERT/UPDATE |
| development_events | 비공개 원본 이벤트 | 없음 | 소유자 SELECT만 | SELECT/INSERT만 |
| devlogs | 별도 검토된 일지 | 공개 프로젝트의 발행된 공개 일지 SELECT | 공개 또는 소유자 SELECT | SELECT/INSERT/UPDATE |

모든 테이블은 RLS를 활성화한다. 사용자용 write policy가 없는 연결·이벤트·일지는 기본 거부한다. private 테이블에는 사용자 policy 자체를 두지 않는다. service_role은 RLS를 우회하므로 서버의 소유권 검사와 입력 제한이 반드시 필요하다. SQL GRANT도 명시하지만 DB 관리자까지 변경 불가능한 증명 장치는 아니다.

일반 사용자에게 DELETE를 부여하지 않는다. 서비스 출시 전 탈퇴/삭제/법적 보관 정책과 감사 가능한 서버 삭제 절차를 별도로 구현한다. 참조는 기본 RESTRICT/NO ACTION으로 두어 우발적 연쇄 삭제를 방지한다.

## 단계 1 프로젝트 생성 경계

추가 migration은 새 테이블 없이 `projects.request_id uuid`와 `(owner_id,request_id)` UNIQUE를 추가한다. 기존 행에는 무작위 UUID가 채워진다. request_id는 재전송 식별자이며 인증 비밀이 아니다. 공개 프로젝트의 SELECT에는 이 값도 포함될 수 있지만 다른 사용자는 자신의 소유권 범위에서만 재사용할 수 있다. 기존 baseline은 변경하지 않는다.

`public.create_project(p_request_id uuid,p_name text,p_description text,p_genre text,p_status text,p_visibility text)`는 `public.projects` 복합 행 하나를 반환한다. SDK에서는 `.rpc(...).single()`로 받는다. 여섯 인수는 필수이며 name의 바깥 공백을 제거하고 이름 1–100자, 소개 최대 5000자, 장르 최대 80자, 기존 status/visibility 열거값을 DB에서도 검증한다. owner_id/id/created_at은 인수로 받지 않는다.

- `authenticated`의 직접 INSERT는 테이블 권한뿐 아니라 baseline의 **컬럼 INSERT 권한까지 철회**한다. 따라서 직접 Data API 호출로 생성 한도를 우회할 수 없다. 기존 소유자 UPDATE RLS와 컬럼별 GRANT는 유지하며 owner_id/request_id/created_at 변경은 허용하지 않는다.
- RPC는 `SECURITY DEFINER`, 빈 search_path, 완전 한정 객체명을 사용한다. PUBLIC/anon/service_role EXECUTE를 철회하고 authenticated에만 부여한다. RLS를 우회하는 이 한정된 함수 내부에서는 `auth.uid()`가 없으면 거부하고, 기존 행 조회·한도 계산·INSERT 모두 해당 사용자로 고정한다. 일반 목록/상세 조회는 계속 사용자 JWT와 RLS를 사용한다.
- 사용자별 트랜잭션 advisory lock 뒤 동일 UUID/동일 입력이면 기존 행을 반환한다. 다른 입력이면 `PT409`. 이 반환은 한도 검사보다 먼저 수행하여 응답 유실 후 재시도가 한도 때문에 실패하지 않게 한다. 반환 행이 이후 편집된 경우 원래 입력 재전송도 충돌할 수 있으며 새 프로젝트를 만들지는 않는다.
- 사용자별 새 생성은 최근 1분 5개, 총 100개까지 허용한다. 초과하면 `PT429`. 여러 서버 인스턴스도 같은 잠금을 사용한다. READ COMMITTED의 잠금 이후 새 스냅샷을 전제로 하며 다른 격리 수준은 `PT409`로 거부한다. 성공 행 수에 대한 한도이며 인증 실패/조회/충돌 요청 자체의 전체 트래픽 제한을 대신하지 않는다.
- `PT400`: 입력 오류, `PT401`: 인증 식별자 없음, `PT409`: 요청 충돌 또는 격리 수준, `PT429`: 생성 한도. 서버 관리자 직접 작업은 한도의 보증 범위 밖이며 이번 웹 경로에 관리자 키는 사용하지 않는다.

SQL 테스트 `supabase/tests/security.sql`은 트랜잭션 안에서 합성 A/B/한도 계정을 만들고 anon/authenticated/service_role로 실제 쿼리를 시도한 뒤 ROLLBACK한다. 이 파일 작성 및 정적 검토는 PostgreSQL 실행 통과가 아니다. 실제 JWT 경유/동시 요청/세션 만료는 별도 통합 검증이 필요하다.

## 제약과 식별자

### Unity 연결 관리 (`202612050003`, 테스트 프로젝트 적용 확인)

기존 `project_connections`와 `private.connection_secrets`를 재사용한다. 새 `manage_unity_connections` 함수는 `SECURITY INVOKER`와 빈 `search_path`를 사용하고 `service_role`만 실행한다. 호출자 UUID는 검증된 웹 세션에서 가져오며 프로젝트 소유권은 사용자 RLS 조회와 함수 내부에서 각각 확인한다. 목록에는 연결 ID, 도구, 생성·폐기·만료 시각만 반환한다. 기존 테이블 권한과 RLS는 유지한다.

프로젝트별 트랜잭션 잠금으로 발급 요청 중복, 분당 5회 및 활성 연결 10개 한도를 제어한다. 폐기와 새 연결·해시 저장은 재발급 트랜잭션 안에서 함께 성공하거나 롤백된다. 기존 연결의 원본 기록은 보존한다. 발급 토큰은 SHA-256 해시만 DB에 전달하며, API 오류와 로깅에 원문·해시를 포함하지 않는다. 배포 시 요청·응답 본문 및 DB 파라미터 로깅에서 비밀이 제외되는지도 확인한다.

- 프로젝트와 사용자 UUID. 소유권 이전은 지원하지 않으며 owner_id UPDATE 권한이 없다.
- 연결 `(id,project_id)` 복합 FK로 타 프로젝트 연결 ID 삽입을 차단한다.
- 이벤트 `(connection_id,event_id)` UNIQUE. 재전송 시 새로운 ID를 발급하지 않는다.
- 발생 시각은 클라이언트 보고, received_at은 서버 DB 시계. 향후 RPC는 received_at 입력을 받지 않는다.
- 초기는 script.changed/play.entered/play.exited/recording.started/recording.stopped만 허용한다. source는 system_auto만 허용하며 AI/시연을 운영 이벤트로 위장할 수 없다.
- asset_ref는 Unity 자산 GUID 등 불투명 UUID이며 경로/파일명/내용을 보관하지 않는다. 컴파일 오류 전문도 초기 스키마에 없다.
- 원본 이벤트는 UPDATE/DELETE 권한 없음. 공개 일지는 원본 레코드를 공유하지 않는다.
- 공개 프로젝트/프로필의 모든 컬럼은 공개 가능한 값만 담는다. 추가 비공개 설정은 별도 테이블로 분리한다.

## 후속 테이블 (아직 생성하지 않음)

| 테이블 | 관계 및 예정 권한 |
|---|---|
| ai_usage_events | project/connection FK, 소유자 조회·서버 추가 전용, 출처/도구/시각/허용한 목적 |
| follows | user/project UNIQUE, 본인 조회·추가·삭제, 공개 집계는 별도 안전한 조회 |
| likes | user/devlog UNIQUE, 본인 추가·삭제, 공개 집계 |
| comments | 공개 devlog FK, 공개 조회·본인 작성/편집, 개발자 moderation 별도 |
| feedbacks | project/author FK, 상태 enum·개발자 답변, 공개 여부 정책, 상태 변경은 프로젝트 소유자 |
| feedback_event_links | feedback/event 복합 관계로 같은 project 보장, 소유자 전용; 소비자에게 원본 노출 금지 |
| test_builds | project FK, 승인된 외부 HTTPS 링크/버전/안내, 소유자 관리·승인된 공개본만 조회 |
| demo.sessions/events | 서버만 접근, 짧은 수명·별도 인증·행 수 제한·자동 정리 |
| donations | 결제 도입 전 생성하지 않음 |

대표 이미지는 018에서 구현한다. 공개 범위 4종 중 승인/비공개를 먼저 구현하며 즉시/지연 공개는 검증된 안전한 요약만 대상으로 한다.

## Unity 이벤트 수집 (`202612050004`, Supabase 미적용)

서버 역할 전용 `ingest_unity_batch`가 해시로 Unity 연결을 찾아 해당 행을 잠근 뒤 만료와 폐기를 확인한다. 토큰 폐기·재발급 작업도 이 연결 행을 잠근다. `private.ingestion_limits`는 연결별 현재 1분 창의 요청·이벤트 수를 한 행으로 유지한다. 기존 `(connection_id,event_id)` 유일 제약을 사용하며 같은 ID의 내용이 충돌하면 배치 쓰기를 롤백한다. Supabase 적용 전까지 로컬 SQL 실행 결과는 [TEST_REPORT.md](TEST_REPORT.md)를 따른다.

## 적용 절차

별도 승인 후 테스트 Supabase에 `202612050001` → `202612050002` 순서로 migration 적용 → `supabase/tests/security.sql` 실행 → 실제 JWT 두 계정과 anon/service_role로 `supabase/tests/README.md` 검증 → DB 타입 생성 → Realtime publication migration 추가 → 운영 적용 승인. 자동 GRANT에 의존하지 않으며 새 RPC의 기본 PUBLIC EXECUTE도 반드시 철회한다. 새 테이블/기능은 적용 순서가 있는 추가 migration으로 관리한다.

공식 근거: [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Data API 보안](https://supabase.com/docs/guides/api/securing-your-api), [DB 함수 권한](https://supabase.com/docs/guides/database/functions), [PostgreSQL advisory lock](https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADVISORY-LOCKS).

## 006 기본 개발 현황 공개

비공개 development_overview_consents는 서버가 기록한 동의 버전과 시각 및 철회 시각을 보관한다. 기존 프로젝트는 마이그레이션에서 갱신하지 않는다. 트리거는 동의 없는 신규 공개 및 비공개에서 공개로 전환하는 쓰기를 차단한다. 제한된 공개 집계 함수는 공개 상태와 유효한 동의를 같은 쿼리에서 확인하며 원본 테이블의 GRANT·RLS는 유지한다.

## 008 반복 활동 분석

private.development_pattern_settings는 활성 버전의 임계값과 시간 기준을 저장한다. 규칙을 바꿀 때 관리자 트랜잭션에서 이전 버전을 비활성화하고 다음 버전을 활성화한다. 공개 함수는 006의 공개 상태·동의 검사를 호출하고, 그 경계를 통과한 프로젝트에만 제한된 분석 결과를 합친다. 원본 이벤트의 GRANT와 RLS는 유지한다. 부분 인덱스는 실제 자동 수집의 script.changed, play.entered, script.content_revisited만 포함한다.

## 009 선택 개발 일지

기존 devlogs 테이블을 재사용한다. 쓰기 RPC 두 개에만 authenticated 실행 권한을 부여하고, 두 함수는 DB에서 소유권을 확인한다. 원본 기록의 참조, 내부 ID, 시각과 그 밖의 메타데이터를 일지에 저장하지 않는다. 종류별 건수만 스냅샷 텍스트로 추가한다. 원본과 일지의 기존 GRANT·RLS를 유지한다.

## 010–014 데모, AI, 탐색 및 커뮤니티

- 010의 데모 유형은 생성 후 고정된다. 시뮬레이션은 별도 이벤트 테이블에 저장하고 실제 프로젝트의 도구 연결·수집·통계와 분리한다.
- 011은 기존 개발 일지에 소유자만 조회하는 AI 초안을 저장한다. 제한된 함수로 검토 후 발행하고 비공개 테이블에 사용자별 하루 3회 요청 한도를 저장한다.
- 012의 AI 도구 이벤트는 비공개 테이블에 저장한다. 서버가 연결 ID에서 도구를 정하고 연결·이벤트 UUID별로 중복을 방지한다. 공개 요약에 도구별 건수만 합치며 Unity 집계는 기존 범위를 유지한다.
- 013의 탐색 함수는 공개 프로젝트만 조회한다. 도구 이름은 공개 동의가 유효할 때만 제공한다. 외부 링크의 HTTPS 제약과 프로젝트 소유자 쓰기 정책을 적용한다.
- 014의 팔로우는 본인 여부만 직접 조회할 수 있다. 댓글과 피드백의 원본 테이블에는 브라우저 역할의 직접 권한이 없다. 공개 함수는 발행된 일지의 최신 댓글만 제공하고, 피드백은 프로젝트 소유자와 작성자에게만 제공한다. 작성자가 댓글을 수정할 수 있으며 작성자와 프로젝트 소유자가 댓글을 숨길 수 있다. 모든 변경은 사용자별 요청 제한을 적용한다.

## 017 프로젝트 게시판

`project_board_posts`는 프로젝트의 게시글과 진행 상태를 저장하고 `project_board_comments`는 게시글에 달린 댓글과 작성자를 저장한다. 게시글을 삭제하면 해당 댓글도 삭제된다. 두 테이블은 RLS를 활성화하고 브라우저 역할과 서비스 역할의 직접 권한을 철회한다. 조회 RPC는 소유자 또는 공개 동의가 유효한 공개 프로젝트의 방문자에게 현재 사용자 권한에 맞춘 결과를 반환한다. 페이지는 생성 시각과 ID의 내림차순으로 정렬한다.

변경 RPC는 프로젝트와 대상 게시글을 같은 트랜잭션 안에서 잠근다. 게시글 관리 권한은 소유자에게, 댓글 수정 권한은 작성자에게, 댓글 삭제 권한은 작성자와 소유자에게 있다. 공지사항에는 진행 상태가 없으며, 게시글 유형을 바꾸면 새 유형의 진행 중 상태에서 시작한다. 해결·모집 상태와 댓글 작성 권한은 각각 확인한다. 요청 한도는 기존 `private.community_rate`를 사용한다.

## 018 프로젝트 대표 이미지

`projects.cover_path`는 프로젝트 UUID 아래의 무작위 객체 키를 보관한다. `project-covers`는 WebP 최대 5MiB만 받는 비공개 Storage 버킷이다. RLS는 현재 경로와 프로젝트 공개 범위 또는 소유권을 확인한 뒤 일반 다운로드 작업만 허용한다. Storage가 직접 다운로드를 거부하면 웹 API는 방문자 권한으로 확인한 경로만 서버 전용 연결로 읽고, 응답 전에 같은 방문자 권한으로 현재 경로와 접근 가능 여부를 한 번 더 확인한다. 쓰기는 검증된 파일만 받는 서버 경로와 서비스 역할 전용 RPC를 거치며, RPC는 프로젝트를 잠그고 소유권과 이전 경로를 확인한다.

새 객체 경로는 업로드 전에 정리 대기열에 기록된다. 업로드를 완료한 뒤 프로젝트에 연결할 수 있는 시간은 2분이고, 연결되지 않은 객체는 15분 뒤 정리 대상이 된다. 교체·이미지 제거·프로젝트 삭제는 트리거가 이전 경로를 즉시 정리 대기열에 넣는다. 실제 삭제는 Storage API로 수행한다. 웹은 업데이트 응답 뒤 정리를 시도하고, 실패나 관리자 프로젝트 삭제 뒤 남은 작업은 아래 명령으로 처리한다. `--watch`로 1분 간격의 지속 처리를 실행할 수 있다. [Supabase Storage 객체 삭제](https://supabase.com/docs/guides/storage/management/delete-objects)

```powershell
npm.cmd run cleanup:project-covers
npm.cmd run cleanup:project-covers -- --watch
```

023은 기존 예약과 비교 후 교체를 사용하며, 픽셀 처리 전에 사용자별 최대 동시 2건과 10분당 10회의 업로드 시작을 적용한다. 프로젝트별 기존 한도는 최대 5건이다. 소유자별 트랜잭션 잠금이 동시 입장 검사를 직렬화한다. 한 사용자가 정상 교체와 일시 실패 재시도를 할 수 있는 범위를 남기면서 여러 프로젝트를 통한 CPU 점유를 제한한다. 명시적 실패 시 활성 슬롯만 반환하고, 서버가 중단되면 2분의 임대 만료 후 슬롯을 회수한다. 정리 절차와 권한 및 경보는 [대표 이미지 정리 운영 절차](COVER_CLEANUP_RUNBOOK.md)에 정리했다.

## 019 공개 프로젝트 갤러리

`explore_public_gallery`는 공개 프로젝트의 메타데이터, 공개 프로필의 표시명, 팔로워 합계와 기존 대표 이미지 경로를 반환한다. 프로젝트 소유자나 팔로워 ID는 반환하지 않는다. 공개 동의가 있는 프로젝트에만 활동 날짜와 연동 도구를 반환한다. 실제 Unity 관측과 데모 시뮬레이션은 각 저장소에서 별도로 조회하며 한국 시간 기준 날짜만 공개한다.

검색·필터와 전체 건수 계산은 페이지보다 먼저 수행한다. 같은 값은 등록 시각과 프로젝트 ID로 순서를 결정한다. 함수 실행 권한은 `anon`과 `authenticated`에 부여한다. 025 이후 커서 기준 행이 공개·필터 집합에서 사라지면 `cursor_missing: true`와 빈 페이지를 반환한다. 첫 페이지 복귀 시 화면에서 기존 필터를 유지한다.

## 020 내 프로젝트 요약

`my_project_summaries`는 최대 50개 프로젝트 ID를 받아 현재 인증 사용자가 소유한 행만 반환한다. 결과는 최근 활동 시각, 일지와 팔로워 합계, 도구별 연동 상태와 최근 7일 수신 여부다. 연결 및 최근 수신을 독립적으로 평가하고 데모는 시뮬레이션만 조회한다. 원본 이벤트, 토큰, 팔로워의 식별자는 응답에 포함하지 않는다. 함수는 `authenticated`만 실행할 수 있다. 기존 테이블·RLS·GRANT·대표 이미지 접근 경로는 유지한다.

내 프로젝트 필터는 기존 소유자·ID 커서 목록 쿼리에 조건을 추가한다. 상단 통계는 커서와 무관한 공개·비공개 건수 조회를 사용한다.

## 021 홈 공개 게시글

`home_board_posts`는 공개 동의가 유효한 공개 프로젝트의 기술 질문·아이디어 모집·의견 요청 중 최신 3개를 반환한다. 게시글과 프로젝트의 표시 정보 및 전체 댓글 수만 포함하며, 소유자 세션에서도 같은 공개 조건을 적용한다. `anon`과 `authenticated`에 함수 실행 권한을 부여하고 기존 테이블과 함수의 권한·RLS를 유지한다.
