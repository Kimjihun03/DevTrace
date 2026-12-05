# 데이터베이스 설계

`supabase/migrations/202612050001_initial.sql`은 **미적용·DB 실행 미검증** 초기 설계다. 운영 DB에 바로 실행하지 않는다. Data API 활성화, 테이블 자동 GRANT 비활성화, 자동 RLS 활성화 설정을 유지하며 SQL에서도 명시적으로 권한을 선언한다.

## 초기 테이블과 권한

| 테이블 | 용도 | anon | authenticated | service_role |
|---|---|---|---|---|
| profiles | 공개용 이름/소개만; 이메일 없음 | SELECT | SELECT, 본인 INSERT/일부 UPDATE | SELECT/INSERT/UPDATE |
| projects | 이름/소개/장르/상태/소유자/공개 여부 | 공개 SELECT | 공개 또는 본인 SELECT, 본인 INSERT/일부 UPDATE | SELECT/INSERT/UPDATE |
| project_connections | 프로젝트/도구/폐기 시각, 비밀 없음 | 없음 | 소유자 SELECT | SELECT/INSERT/UPDATE |
| private.connection_secrets | SHA-256 토큰 해시/만료 시각 | 없음 | 없음 | SELECT/INSERT/UPDATE |
| development_events | 비공개 원본 이벤트 | 없음 | 소유자 SELECT만 | SELECT/INSERT만 |
| devlogs | 별도 검토된 일지 | 공개 프로젝트의 발행된 공개 일지 SELECT | 공개 또는 소유자 SELECT | SELECT/INSERT/UPDATE |

모든 테이블은 RLS를 활성화한다. 사용자용 write policy가 없는 연결·이벤트·일지는 기본 거부한다. private 테이블에는 사용자 policy 자체를 두지 않는다. service_role은 RLS를 우회하므로 서버의 소유권 검사와 입력 제한이 반드시 필요하다. SQL GRANT도 명시하지만 DB 관리자까지 변경 불가능한 증명 장치는 아니다.

일반 사용자에게 DELETE를 부여하지 않는다. 서비스 출시 전 탈퇴/삭제/법적 보관 정책과 감사 가능한 서버 삭제 절차를 별도로 구현한다. 참조는 기본 RESTRICT/NO ACTION으로 두어 우발적 연쇄 삭제를 방지한다.

## 제약과 식별자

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
| private.ingestion_limits | 연결/시간창 UNIQUE, 원자적 카운터, 서버만 접근 |
| donations | 결제 도입 전 생성하지 않음 |

대표 이미지는 Storage bucket 정책·파일 크기/형식 검증 구현 시 컬럼을 추가한다. 공개 범위 4종 중 승인/비공개를 먼저 구현하며 즉시/지연 공개는 검증된 안전한 요약만 대상으로 한다.

## 적용 절차

별도 승인 후 테스트 Supabase에 migration 적용 → 실제 JWT 두 계정과 anon/service_role로 `supabase/tests/README.md` 검증 → DB 타입 생성 → Realtime publication migration 추가 → 운영 적용 승인. 자동 GRANT에 의존하지 않으며 새 RPC의 기본 PUBLIC EXECUTE도 반드시 철회한다. 새 테이블/기능은 적용 순서가 있는 추가 migration으로 관리한다.

공식 근거: [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Data API 보안](https://supabase.com/docs/guides/api/securing-your-api).
