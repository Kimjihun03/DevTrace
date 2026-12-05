# 테스트 및 검증 결과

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
