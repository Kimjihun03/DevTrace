# 시스템 구조

## 현재와 목표

현재 구현은 Next.js 안내 페이지 및 설정 파일뿐이다. 아래 연결 흐름은 설계이며 작동 중인 시스템이 아니다.

```mermaid
flowchart LR
  U[Unity Editor] --> Q[제한된 로컬 큐]
  Q --> A[Next.js 인증·검증·한도]
  A --> E[비공개 development_events]
  E --> R[Realtime + 재연결 보충 조회]
  R --> O[소유자 대시보드]
  E --> D[개발자 검토·민감정보 제거]
  D --> P[공개 devlogs]
  P --> C[소비자 피드·피드백]
```

## 디렉터리

```text
apps/web/                   Next.js 앱, Route Handlers, Supabase 클라이언트
  src/app/                  현재 안내 페이지; 이후 공개 화면/관리 화면/API
  src/lib/supabase/          현재 연결 경계 설명; 인증 단계에서 구현
packages/unity/             Editor 전용 UPM 패키지 계획
integrations/ai/            Codex/Claude 지원 확인 및 어댑터 계획
supabase/migrations/        검토 가능한 SQL 이력 (아직 미적용)
supabase/tests/             DB 권한 통합 검증 시나리오
tests/                      설치 없이 실행 가능한 기본 구성 검사
docs/                       기획·계약·검증·의사결정
```

웹만 npm workspace로 관리한다. Unity는 C# UPM 패키지이며 npm 패키지가 아니다. AI 모듈은 아직 실행 환경이 확정되지 않아 패키지를 만들지 않는다.

## 경계

일반 웹 조회/프로젝트 편집은 사용자 JWT와 RLS를 적용한다. 서버는 공개/비공개 여부를 클라이언트 필터에만 맡기지 않는다. 소유자 변경 컬럼은 UPDATE GRANT에서 제외한다.

수집 API는 Unity 전용 토큰을 검증하고 토큰에 연결된 project_id/connection_id/source를 부여한다. 수집기에서 DB 키를 받지 않는다. 비밀 스키마는 Data API 노출 목록에 넣지 않는다. 차기 migration에서 service_role만 호출 가능한 제한된 RPC로 토큰 검증·폐기 확인·한도 검사·중복 제거·INSERT를 한 트랜잭션에 묶는다. SECURITY DEFINER 함수가 필요하면 search_path 고정, 이름 완전 한정, PUBLIC EXECUTE 철회를 적용한다. 해당 RPC는 아직 없다.

공개 devlog 작성은 서버 경유로만 허용한다. 서버는 사용자 JWT로 프로젝트 소유권을 먼저 검증하고 출처를 결정한다. 원본을 그대로 공개하지 않고 별도 공개용 텍스트만 저장한다. 수동 텍스트는 개발자 작성으로 표시한다. 자동·AI 출처 위조를 허용하지 않는다.

시연은 demo 스키마의 세션/이벤트를 별도 migration으로 추가한다. 공통 이벤트 검증 함수를 재사용하되 인증/저장 어댑터는 별개이며, 운영 수집 API는 시연 토큰을 거절한다. demo 스키마는 Data API 직접 접근을 허용하지 않는다.

## 실시간

소유자 이벤트만 Supabase Postgres Changes의 INSERT로 구독할 계획이다. RLS 검증 후 해당 테이블만 publication에 등록한다. Realtime은 영구 큐가 아니므로 구독 완료 후 초기 조회, ID 중복 제거, 재연결마다 `(received_at,id)` 커서 조회를 수행한다. 공개 피드는 devlogs만 읽는다. 비공개 전환 시 기존 클라이언트의 재조회/화면 제거도 검증한다. 이미 읽은 공개 데이터의 회수는 보장할 수 없다.

## 배포

승인 후 Vercel Root Directory를 apps/web으로 지정하고 workspace 잠금 파일/빌드 감지를 확인한다. 운영과 테스트 Supabase 환경을 분리한다. 개인화 페이지 캐시 금지, 비밀환경변수 별도 등록, 인증 리다이렉트 allowlist, HTTPS, 오류 로그 마스킹, 백업 복원 시험 후 공개한다.
