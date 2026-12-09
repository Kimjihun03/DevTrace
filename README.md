# DevTrace

게임 개발 과정을 기록하고 플레이어가 공개된 개발 현황과 일지를 보고 직접 판단할 수 있는 커뮤니티입니다. **기록은 자동으로, 기본 현황은 의무적으로, 세부 내용은 선택적으로, 판단은 소비자가.**

- 개발자는 Unity 활동을 수집하고 비공개 실시간 타임라인에서 확인할 수 있습니다. 선택한 기록으로 일지를 작성하고 원하는 일지만 공개합니다.
- 방문자는 공개 프로젝트를 탐색하고, 공개에 동의한 프로젝트의 자동 집계와 개발자가 공개한 일지를 읽을 수 있습니다. 로그인한 사용자는 팔로우, 댓글, 비공개 피드백을 사용할 수 있습니다.
- 데모 프로젝트는 Unity 없이 시뮬레이션 기록을 생성합니다. 화면에 DEMO를 표시하고 실제 개발 통계에서 제외합니다.
- 관측 기록은 품질, 작성자, AI 미사용을 입증하지 않습니다.

## 로컬 실행

Node.js 24–26과 npm을 설치합니다. Windows PowerShell 기준입니다.

```powershell
npm.cmd ci
Copy-Item .env.example apps/web/.env.local
npm.cmd run dev
```

기존 `.env.local`은 보존하고 필요한 값만 편집합니다. [localhost:3000](http://localhost:3000)에서 접속합니다. 별도 개발 Supabase를 쓰는 경우 저장소의 마이그레이션을 순서대로 적용하고 [SQL 검증 절차](supabase/tests/README.md)를 따릅니다. 이미 적용된 DB에는 마이그레이션을 재실행하지 않습니다.

| 환경변수 | 설정 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 개발 DB의 Project URL 및 publishable key |
| `SUPABASE_SECRET_KEY` | 서버 전용. 연동 토큰 관리, Unity/AI 도구 수집, 데모·AI 요청 제한과 대표 이미지 쓰기·정리에 사용 |
| `APP_ORIGIN` | 서비스의 정확한 origin. 로컬에서는 생략 가능. 배포에서는 끝 슬래시 없는 HTTPS 주소 |
| `DEVTRACE_DEMO_ENABLED` | Unity 없이 체험하려면 `true`. 프로젝트 생성과 시뮬레이션 서버 동작을 함께 활성화 |
| `GEMINI_API_KEY`, `DEVTRACE_GEMINI_FREE_TIER` | 선택. 무료 등급 Gemini 프로젝트 키를 서버에 설정하고 `DEVTRACE_GEMINI_FREE_TIER=true` 지정 |

서버 키와 연동 토큰을 Git, 브라우저 설정이나 제출 문서에 넣지 않습니다. AI 일지 요청에는 사용자가 선택한 이벤트의 종류별 건수만 전송하며 개발자의 동의와 공개 전 검토가 필요합니다.

## 교수자 체험 절차

1. 시연 서버에서 회원가입하고 이메일 인증을 마친 후 로그인합니다.
2. **내 프로젝트 → 데모 프로젝트 만들기**에서 데모를 생성합니다.
3. 상세 화면에서 시뮬레이션 버튼을 눌러 기록을 만들고 DEMO 표기를 확인합니다.
4. 기록을 선택해 비공개 일지를 저장합니다. 기본 개발 현황 공개에 동의한 후 프로젝트와 일지를 공개합니다.
5. 로그아웃하거나 별도 브라우저 창을 열고 **프로젝트 탐색 → 프로젝트 유형 → 데모**에서 열람합니다. 시뮬레이션 기록은 실제 활동 통계에 포함되지 않습니다.

Unity 설치가 가능하면 로컬 패키지 `packages/unity/package.json`을 Package Manager로 추가합니다. 프로젝트 상세에서 Unity 연동 토큰을 발급하고 **Tools → DevTrace**에 서버 주소와 토큰을 입력합니다. 테스트 스크립트를 실제로 변경하면 소유자 타임라인에서 확인할 수 있습니다. [Unity 설치 및 확인 절차](docs/UNITY_INTEGRATION.md)

## 검증

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start
npm.cmd run test:e2e:install
npm.cmd run test:e2e
```

Playwright 기본 스위트는 모의 Supabase와 로컬 프로덕션 서버를 이용해 데스크톱, 태블릿, 모바일 Chromium을 검증합니다. 실제 Supabase, Unity 및 외부 AI 결과는 [테스트 보고서](docs/TEST_REPORT.md)에 구분해 기록합니다.

## Vercel 및 제출 준비

1. 배포 승인 후 Vercel에 저장소를 연결합니다. Framework Preset은 **Next.js**, Root Directory는 **apps/web**, Node.js는 **24.x**로 설정합니다. npm workspace 잠금 파일을 참조할 수 있도록 루트 밖 소스 포함을 활성화하고 기본 Install/Build 명령을 사용합니다. [Vercel 모노레포 설정](https://vercel.com/docs/monorepos)
2. 배포 환경별 환경변수를 Vercel에 설정합니다. Supabase Authentication의 **Site URL**에는 승인된 배포 origin, **Redirect URLs**에는 정확한 `https://<배포호스트>/auth/confirm`을 등록합니다. 테스트 URL은 사용하는 환경의 정확한 콜백만 추가합니다. 링크를 보낸 브라우저에서 PKCE 이메일 인증과 로그인까지 확인합니다. [Supabase 인증 리다이렉트](https://supabase.com/docs/guides/auth/redirect-urls)
3. 승인된 배포 주소에서 브라우저, Unity 연동, 응답 유실 후 재전송 및 공개 범위를 다시 확인한 후 제출 링크로 사용합니다. GitHub 주소는 [Kimjihun03/DevTrace](https://github.com/Kimjihun03/DevTrace)입니다. 배포 주소는 외부 배포 승인 후 확정합니다.

[개발 계획](docs/DEVELOPMENT_PLAN.md) · [기획](docs/PROJECT_SPEC.md) · [API](docs/API.md) · [DB와 권한](docs/DATABASE.md) · [AI 도구 연결](integrations/ai/README.md) · [협업 결정 기록](docs/AI_LOG.md)
