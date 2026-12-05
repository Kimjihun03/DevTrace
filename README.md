# DevTrace

게임 개발 과정을 기록하고 개발자와 플레이어를 연결하는 커뮤니티.
**기록은 객관적으로, 공개는 선택적으로, 판단은 소비자가.**

## 현재 상태

초기화·설계 단계다. Next.js App Router/TypeScript/Tailwind 구성과 안내 페이지, Supabase 의존성 선언, SQL 초안 및 문서를 작성했다. **설치·잠금 파일·lint·typecheck·빌드·기존 테스트 3개를 검증**했다. 프로젝트 자체 Playwright/Chromium으로 세 화면 크기에서 E2E 6개를 통과하고 스크린샷을 저장했다. 버튼·링크가 아직 없어 해당 테스트 3개는 건너뛴다. 실제 Supabase 연결·Unity 플러그인·로그인·Realtime·시연·AI는 아직 구현하지 않았다.

기존 발표 기한은 적용하지 않는다. 기능을 단계별로 검증하며 실제 서비스로 확장한다.

## 설치 및 실행

지원 중인 Node LTS와 npm을 사용한다. 로컬 확인 버전은 Node 26.13.0/npm 11.20.0이다. 네트워크 접근 가능한 터미널에서 저장소 루트 기준:

```powershell
npm.cmd install
Copy-Item .env.example apps/web/.env.local
npm.cmd run dev
```

`.env.local`이 이미 있다면 복사로 덮어쓰지 말고 직접 편집한다. Supabase URL/publishable key는 사용자가 직접 입력한다. secret key는 향후 서버 전용 기능에만 필요하며 현재 안내 페이지에는 어떤 키도 필요하지 않다. 키를 대화·Git·스크린샷에 포함하지 않는다. 기존 legacy anon/service_role 키를 쓰려면 연결 구현 단계에서 변수 매핑을 확인한다.

브라우저에서 localhost:3000으로 접속한다. 현재는 초기 안내만 표시한다. 실제 설치로 생성된 package-lock.json을 유지하고 재현 설치에는 `npm.cmd ci`를 사용한다. 현재 폴더는 Git 저장소로 초기화되지 않았으며 커밋·원격 연결은 하지 않았다.

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

Node 정적 테스트는 의존성 설치 없이 실행 가능하지만 앱/DB 검증을 대신하지 않는다. PowerShell 실행 정책을 바꾸지 않고 npm.cmd를 사용한다.

## 프로젝트 안내

### Chromium E2E

루트 PowerShell에서 실행한다. 내장 Browser 플러그인과 독립적으로 동작한다.

```powershell
npm.cmd run test:e2e:install
npm.cmd run test:e2e
```

첫 명령은 Chromium을 설치한다. 두 번째는 매번 프로덕션 빌드 → 127.0.0.1:3100 서버 시작 → 테스트 → 서버 종료를 수행한다. 3100 포트가 사용 중이면 기존 서버를 재사용하지 않고 실패한다. 별도 키나 DB 연결은 필요 없다. 테스트 코드는 `apps/web/tests/e2e/pages.spec.ts`, 설정은 `apps/web/playwright.config.ts`에 있다.

- 화면 크기: desktop 1440×900, tablet 768×1024, mobile 375×812 (모두 Chromium).
- 검증: 홈 HTTP 200·제목·한국어·안내 문구, 가로 넘침/주요 요소 경계, 콘솔 error·pageerror, 404 응답/화면과 브라우저 뒤로 이동. 404 테스트는 예상된 HTTP 404 콘솔 메시지 대신 uncaught pageerror만 검사한다.
- 결과: `apps/web/playwright-report/index.html`; 각 화면의 `home.png`, `not-found.png`는 `apps/web/test-results/` 아래 테스트별 폴더에 저장하며 HTML 보고서에도 첨부한다. 실패 시 스크린샷·trace를 남긴다.
- 결과 폴더는 다음 실행 때 교체된다. 필요한 자료는 별도 보관한다. Git과 ESLint 대상에서 제외했다. 스크린샷 저장이며 픽셀 기준 이미지와 비교하는 회귀 테스트는 아니다.
- 현재 제품 버튼·링크는 없으므로 상호작용 테스트는 명시적으로 skip한다. 실제 기능 추가 시 해당 테스트에 클릭 대상과 이동 URL/기대 상태를 작성한다.

이 실행 환경에서는 Chromium 캐시 설치에 `EPERM: operation not permitted, mkdir`가, 테스트 실행에 `spawn EPERM`이 발생했다. 각 명령의 권한 승인 후 성공했다. 보안 정책·방화벽·실행 정책을 변경하지 않았으며 제한된 환경에서는 다시 승인이 필요할 수 있다.

- [전체 기획](docs/PROJECT_SPEC.md) · [개발 순서/완료 기준](docs/DEVELOPMENT_PLAN.md)
- [구조](docs/ARCHITECTURE.md) · [DB/권한](docs/DATABASE.md) · [API 계약](docs/API.md)
- [Unity 연동](docs/UNITY_INTEGRATION.md) · [AI 연동 상태](integrations/ai/README.md)
- [결정/위험](docs/DECISIONS.md) · [검증 결과](docs/TEST_REPORT.md) · [AI 협업 기록](docs/AI_LOG.md)

SQL은 원격 DB에 적용하지 않았다. 사용자 승인 후 테스트 DB에서 역할별 권한 검증을 먼저 수행한다. GitHub 원격 연결/푸시, Vercel 배포도 수행하지 않았다.
