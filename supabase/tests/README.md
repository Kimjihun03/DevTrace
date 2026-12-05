# DB 통합 검증 계획 (아직 미실행)

승인받은 테스트 Supabase에 migration을 적용한 후 테스트 사용자 A/B를 생성한다. 실제 JWT와 anon key로 Data API를 호출하고, 별도의 service_role 호출을 비교한다. 각 호출 후 관리자 조회로 최종 행 수를 확인한다. 테스트 데이터/토큰을 저장소나 로그에 남기지 않는다.

1. A의 private/public 프로젝트를 만들고 B/anon은 public만 읽는지 확인.
2. A가 owner_id=B로 INSERT/UPDATE할 수 없는지 확인.
3. A 공개 프로젝트에 private devlog, public 미래 발행, public 과거 발행을 서버로 생성. B/anon은 마지막 하나만 읽어야 함.
4. private 프로젝트의 public devlog는 소유자만 조회 가능.
5. A/B의 연결/원본 이벤트 생성 후 A는 자신의 것만 조회. anon은 원본 SELECT 자체 불가.
6. A/B 모두 events INSERT/UPDATE/DELETE와 연결 변경·일지 직접 작성 거절.
7. private.connection_secrets는 anon/authenticated 스키마 접근 거절. service_role 경로만 허용.
8. 동일 connection/event UUID 재삽입은 unique 위반, 다른 project+connection 조합은 FK 위반.
9. service_role도 이벤트 UPDATE/DELETE GRANT가 없는지 확인. 관리자 변경은 보안 보증 범위 밖.
10. profiles는 공개용 필드만 포함; 다른 사용자 profile 편집과 created_at 변조 거절.
11. 세션 만료/로그아웃 후 보호 조회 거절. Realtime publication 추가 후 B/anon에 A 이벤트가 전달되지 않음 확인.

정적 Node 검사는 SQL 텍스트의 위험한 변경을 경고할 뿐 위 시나리오를 실행하거나 RLS 안전성을 증명하지 않는다.
