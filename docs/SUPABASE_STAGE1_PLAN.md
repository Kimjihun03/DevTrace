# 단계 1 실행 계획 (2026-12-05)

기준: PROJECT_SPEC.md, DEVELOPMENT_PLAN.md 및 사용자의 이번 범위 지시. 초기화는 반복하지 않는다.

## 설계 및 계약

- 기존 Next.js Route Handlers + Supabase SSR을 사용한다. 이메일/비밀번호 회원가입·로그인·로그아웃, 확인 메일 token_hash 처리를 구현한다. 개인 데이터는 요청별 사용자 JWT + RLS로 조회하며 관리자 키를 사용하지 않는다.
- API는 `/api/auth/{signup,login,logout}`, `/api/v1/projects`, `/api/v1/projects/[id]`. 프로젝트 등록 입력은 `request_id,name,description,genre,status,visibility`; owner_id는 검증된 사용자에서 결정한다. 목록은 최대 50개와 UUID 커서, 본인 목록과 공개 조회를 구분한다.
- JSON 변경 요청은 동일 Origin, 32 KiB 스트림 제한, 필드 허용 목록 및 길이/enum/UUID 검증. 인증 요청 제한은 Supabase Auth에 위임한다. 프로젝트 생성은 DB에서 계정별 직렬화, 1분 5개/총 100개, 요청 UUID 멱등성으로 보호한다. 읽기는 페이지 크기를 제한하며 운영 전 플랫폼 전체 요청 제한이 필요하다.
- SQL은 기존 baseline 보존 + 추가 migration. `create_project` RPC 계약: `p_request_id uuid,p_name text,p_description text,p_genre text,p_status text,p_visibility text`; 프로젝트 행을 반환한다. 같은 UUID/같은 입력은 기존 행, 다른 입력은 충돌. 소유권은 auth.uid()로 결정. 사용자 직접 INSERT도 제한을 우회하지 못하게 한다.
- 대안인 서버 관리자 키 CRUD는 RLS 우회 위험 때문에 사용하지 않는다. 새 상태 관리/폼/검증 라이브러리 없이 설치된 SDK와 React를 사용한다.
- 간단한 접근 가능한 폼과 오류/재시도 안내만 구현한다. Unity/AI/디자인/배포 및 프로젝트 편집 UI는 범위 밖이다.

## 작업 및 검증

- [x] 기존 문서/코드/설치 버전/원격 연결 확인, 민감정보 패턴 검사 후 초기 상태 로컬 커밋 (`daf3083`).
- [ ] 네트워크 경계·인증·프로젝트 입력 테스트를 먼저 작성해 실패 확인 후 구현.
- [ ] DB 담당: 추가 migration, 실행 가능한 역할별 SQL 테스트, 권한 문서 갱신. 원격 실행 금지.
- [ ] 메인 담당: SSR 쿠키/세션, API, 인증 및 프로젝트 화면, Playwright 기능·거부 사례.
- [ ] 실제 설정으로 읽기 전용 Auth/Data API 연결 상태 확인. 키/토큰/개인정보 출력 금지.
- [ ] 독립 보안 리뷰 후 수정, npm test/lint/typecheck/build/E2E.
- [ ] AI_LOG/TEST_REPORT/사용자 테스트 가이드 갱신, 변경분 커밋. Push와 DB 적용은 별도 승인 대기.

## 검토 초점

타인 private 프로젝트 및 원본 비노출, owner_id 주입 거부, 쿠키 만료·로그아웃, CSRF/크기 제한, 중복·동시 생성 제한, 이메일 확인 링크 오류, 장애 시 비밀 없는 오류 및 입력 보존.

## 실행 기록

- `.env.local` URL/publishable key 설정 존재만 확인. secret key는 미설정이며 이번 웹 기능에 불필요하다.
- Git 원격 읽기 성공(HEAD 없음: 빈 원격). 샌드박스 Git 인증/쓰기 제한은 명령별 승인으로 해결했다. Push 없음.
- 기존 사용자 승인된 설계와 구체적인 단계 1 실행 요청에 따라 구현 진행. 새 서비스·유료 등록 없음.
