# 단계별 개발 및 검증 계획

기준: [PROJECT_SPEC](PROJECT_SPEC.md). 발표 기한 제한 없음. 각 단계는 이전 단계의 검증 결과를 통과한 뒤 진행한다. 아래 테스트는 계획이며 실제 결과는 TEST_REPORT.md만 따른다.

## 0. 초기화 (이번 작업)

범위: apps/web의 Next.js/TS/Tailwind 구성과 안내 화면, npm workspace, Supabase SDK 선언, 환경변수/ignore, 문서, 초기 SQL.

완료 기준: 실제 의존성 설치 및 잠금 파일 생성, lint/typecheck/build 통과, 안내 화면 확인. 2026-12-05 네트워크 복구 후 설치·잠금 파일·lint/typecheck/build·기존 테스트 3개를 검증했다. npm audit 결과 알려진 취약점 0건이며 설치 버전은 TEST_REPORT에 기록했다. 로컬 프로덕션 서버의 HTTP 200 및 CSS 제공을 확인했으나 브라우저 연결 도구가 unavailable이라 시각 검증은 남았다. 따라서 단계 0의 화면 확인 조건까지 완료했다고 간주하지 않는다.

## 1. 인증·프로젝트·DB 보안

단계 0 후속 검증 (2026-12-05): 사용자 요청으로 내장 Browser 복구 대신 프로젝트 Playwright E2E를 구성했다. Chromium 세 화면 크기에서 홈/404 렌더링, 레이아웃, 홈 콘솔, 이동/복귀 검증 6개를 두 번 통과했다. 홈 데스크톱/모바일 스크린샷을 직접 확인하여 단계 0의 화면 확인 조건을 충족했다. 버튼·링크는 미구현으로 3개 skip이며 다음 기능 구현 시 추가한다. 아래 환경변수·DB 승인 조건은 그대로 유지한다.

파일: apps/web/src/lib/supabase/client.ts, server.ts, src/proxy.ts, src/app/auth/, src/app/projects/, supabase/migrations 및 tests.

입력: 사용자가 직접 설정한 환경변수. 출력: 검증된 사용자 세션, 프로젝트 UUID, 소유권 확인 조회.

재개 준비 확인 (2026-12-05): 기존 migration과 역할별 검증 시나리오를 검토했다. `apps/web/.env.local`은 없으며 psql/Supabase CLI/Docker 실행 파일도 PATH에서 발견되지 않았다. 먼저 안내 화면을 확인하고 사용자가 `.env.local`에 테스트 프로젝트 URL/publishable key를 직접 입력해야 한다. 이후 아래 테스트부터 구현한다. 원격 migration 실행 직전에는 대상 테스트 프로젝트와 SQL을 명시하여 별도 승인을 받는다. 이번 설치 재개 요청은 원격 DB 변경 승인으로 해석하지 않는다.

테스트 먼저: 계정 A/B/anon에서 프로젝트 생성/수정/조회 행렬, owner_id 변경 거절, 공개 프로젝트의 비공개 devlog 비노출, 세션 만료/로그아웃 후 접근 거절. `supabase/tests/README.md`를 실행 가능한 SQL 또는 API 통합 테스트로 전환한다.

그다음: 공식 SSR 쿠키 갱신, 로그인 최소 UI, 프로젝트 생성/상세, 승인된 테스트 DB migration. RLS와 GRANT를 각각 우회 시도한다. 두 계정의 모든 격리 테스트와 웹 checks가 통과해야 완료다.

## 2. 수집 API·토큰

파일: src/app/api/v1/events/batch/route.ts, projects/[id]/connections/route.ts, src/lib/events/, 추가 migration의 private.ingestion_limits 및 제한 RPC.

입력/출력: API.md의 batch JSON 및 accepted/duplicates. 먼저 무토큰·폐기·만료 토큰, 다른 프로젝트 연결, source/received_at 주입, 0/51개 배치, 64 KiB 초과, 알 수 없는 필드, 중복 ID 같은 내용/다른 내용, 원자적 전체 실패 테스트를 작성한다.

구현: 요청 크기 제한 → 검증 → 해시 토큰 확인 → DB 원자적 한도·멱등 추가. 토큰 회전/폐기 경합을 테스트한다. 다중 동시 요청에서도 제한이 유지되고 토큰/본문이 로그에 남지 않아야 완료다.

## 3. Unity → DB → 소유자 웹 (우선 기술 검증)

파일: packages/unity/package.json, Editor/*.cs 및 asmdef, Unity Editor 테스트; src/app/dashboard/, 실시간 구독 모듈; publication migration.

테스트 먼저: event ID 유지, 큐 상한, 실패 재전송, 수집 중지, 도메인 재로드 중복 등록 방지. 실제 Unity script.changed/play.entered/play.exited를 테스트 프로젝트로 발생시킨다.

구현: 콜백 수집·큐·비동기 전송, 상태 표시, authenticated Realtime 구독, 커서 보충 조회. Unity 없는 테스트는 이 단계의 실제 연동 통과로 인정하지 않는다.

완료 기준: 원본 DB 수신 시각 및 웹 표시를 대조, 새로고침 없는 반영, 타인 실시간 구독 차단, 네트워크 차단/응답 유실 복구, 중지 이후 새 수집 중단, Profiler 측정. 화면/로그에 비밀·경로 없음. 목표 지연/성능은 UNITY_INTEGRATION.md를 따른다.

## 4. 공개 일지·시연 분리

파일: src/app/api/v1/devlogs/, src/app/devlogs/, src/app/demo/, demo 스키마 migration.

테스트 먼저: 승인 전 비공개, 공개 필드에 원본 metadata 없음, 다른 프로젝트 일지 발행 거절, 공개 해제 후 재조회, 출처 위조 거절, 시연 토큰으로 운영 수집 거절, 시연 만료/한도/정리.

구현: 수동 일지와 검토·발행, 별도 시연 세션/저장 어댑터. 6종 시연 이벤트를 공통 schema 확장으로 추가하되 운영 Unity 지원 여부와 구분한다. 양쪽 데이터가 조회·집계·Realtime에서 섞이지 않아야 완료다.

## 5. 커뮤니티·테스트 링크·AI

프로필/이미지 Storage, 검색·팔로우·좋아요·댓글·Q&A, 피드백 상태/답변/이벤트 연결, 승인된 외부 테스트 링크 순으로 추가한다. 그 뒤 Codex 공식 지원 확인·도구별 이벤트 수집, 선택적 AI 초안을 구현한다.

검증: 본인 권한·moderation·도배 방지·XSS·외부 URL scheme/host 검증·iframe 제한, 같은 프로젝트의 피드백 연결, 없는 AI 정보 추측 금지, AI API 미설정 시 정상 사용, 동의 철회 시 외부 전송 중단. 기능 투표·지연 공개는 필요가 확인되면 추가한다.

## 6. 서비스 운영·배포 (별도 승인)

운영/테스트 분리, Vercel 환경변수와 Auth redirect, 모니터링 마스킹, 요청/저장/AI 비용 한도, 개인정보 보관·탈퇴/삭제, 악용 신고·차단, 백업 복원, 마이그레이션 실패 복구를 검증한다. 부하 테스트와 키 회전 실험 후 공개 배포 승인을 요청한다. GitHub Private remote는 사용자 제공 URL을 확인하고 연결한다.

## 7. 장기 확장

운영 근거를 바탕으로 다른 엔진, 빌드 자동화/버전 비교, 분쟁 참고 기록, 유사성 검토, 후원/펀딩을 별도 기획한다. 해시 체인은 무결성 참고 자료이지 원작 인증이 아니다. 결제·영상 인프라는 별도 비용/책임 검토가 필요하다.

## 위험 검토 초점

1. 공개 프로젝트라도 원본은 비공개: 단계 1/3에서 두 계정 및 anon 직접 REST/Realtime 시도.
2. 응답 유실 뒤 재전송: 단계 2/3에서 동일 UUID 하나만 저장됨을 확인.
3. 토큰 폐기와 수집 경합: 단계 2에서 병렬 트랜잭션으로 폐기 완료 후 거절 확인.
4. 재로드/오프라인/중지 중 큐: 단계 3에서 의도치 않은 재전송과 메인 스레드 차단 측정.
5. 시연과 자동 출처 위조: 단계 4에서 API 필드 주입·교차 토큰·교차 조회 거절 확인.
