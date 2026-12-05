# 주요 결정 및 위험

2026-12-05, 초기 설계. 사용자가 지정한 기술 스택 안에서 에이전트가 선택한 세부안이며 추후 측정으로 수정한다.

| 결정 | 이유/장점 | 비용/주의 |
|---|---|---|
| Next.js 단일 웹/API + npm workspaces | 운영 요소 최소화, 소스 경계 유지 | 수집 트래픽 커지면 API 분리 검토 |
| 현재 웹만 실행 패키지 | Unity/AI에 불필요한 TS 빌드 없음 | 공유 계약은 문서로 시작, 실제 어댑터 구현 시 계약 테스트 필요 |
| 원본과 devlogs 분리 | 공개 실수와 민감정보 유출 범위 감소 | 검토/발행 단계 필요 |
| GRANT와 RLS 모두 명시 | 자동 권한 설정에 의존하지 않음 | 실제 역할별 DB 검증 필수 |
| 토큰 해시는 private 스키마 | 토큰 테이블 Data API 노출 방지 | 서버 전용 제한 RPC를 다음 단계에서 구현해야 함 |
| 서버만 이벤트 추가·일지 발행 | 원본 수정/출처 위조 경로 축소 | service_role은 RLS 우회하므로 소유권 검증 누락이 큰 위험 |
| 큐 상한·비동기 묶음 전송 | 에디터 부하·트래픽 제한 | 큐 초과 시 누락을 숨기지 않아야 함 |
| 파일명도 초기 비수집 | 프로젝트 구조와 IP 노출 최소화 | AI는 변경 의도를 설명할 수 없음 |
| demo 별도 스키마/인증 | 실제 활동과 혼동 방지 | 만료/정리 작업 필요 |
| 초기 안내 화면만 | 이번 초기화 범위를 명확히 표현 | 실제 제품 UI는 다음 단계 |
| 수동 scaffold | npm 네트워크 제한에서도 설정 작성 가능 | 설치/빌드 확인·잠금 파일 생성 미완료 |

## 남은 기술적 문제와 대응

- npm registry 접근 실패: 환경 제한을 우회하지 않는다. 연결 가능한 환경에서 설치 및 보안 업데이트 확인 후 lockfile 생성.
- Unity .cs import와 domain reload: 디스크 큐 원자 저장 및 handler 중복 방지; 실제 재로드 테스트.
- Realtime 유실/재접속: 영구 전달로 가정하지 않고 커서 재조회와 ID 병합.
- 자동 기록 위조 가능: 클라이언트 토큰 소지자가 보내는 기록임을 명시; 게임 품질·인간 작성 인증 표현 금지.
- 요청 제한 경합: 프로세스 메모리 Map 대신 PostgreSQL 원자적 카운터; 인증 전 공격은 플랫폼 한도 병행.
- 비밀 유출: 키 저장은 사용자 로컬 env만, private 스키마 노출 금지, body/Authorization 로깅 금지.
- 미지원 Codex hook: 버전은 확인했으나 API는 미확인. 구현 전에 공식 지원을 검증하고 불가능하면 미연동으로 표시.
- 공개 후 회수 한계: 화면에서 공개 해제해도 제3자 사본 삭제는 보장하지 않음. 승인 전에 미리보기/주의 표시.
- 유지비: 이벤트 보관 기간·하루 상한·Storage 용량·Realtime 구독 비용을 운영 단계에서 측정하고 제한.

## 확인한 공식 자료

- [Next.js 설치](https://nextjs.org/docs/app/getting-started/installation): App Router 수동 구성과 TypeScript.
- [Tailwind Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs): PostCSS 플러그인 및 CSS import.
- [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client): 브라우저/서버 클라이언트 경계.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [API 보안](https://supabase.com/docs/guides/api/securing-your-api), [Realtime](https://supabase.com/docs/guides/realtime/postgres-changes).
- [Node 릴리스](https://nodejs.org/en/about/previous-releases): 운영은 지원 중인 LTS 사용. 현재 로컬 Node 26.13.0이며 배포 지원은 배포 시 확인.

공식 페이지에서 Next 16.5/Tailwind 4.3을 확인해 manifest 범위를 선언했다. Supabase JS 2 계열과 SSR 0.7 계열 등을 선언했으나 registry 조회 실패로 최신 patch 및 실제 상호 호환성은 확정하지 못했다. 설치 때 Next와 eslint-config-next 버전을 맞추고 최신 안정 패치를 검토한다.
