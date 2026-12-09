# DevTrace 외부 도구 연동 검증

2026-12-09 KST · 출시 후보 `dc41c0789b6f85576be3e37108110a8fd78d81a8` · DevTrace Supabase `zcbrkigurdaquqjclreh`.

사용자가 이번 도구 검증에 한해 기존 DevTrace의 쓰기를 승인했다. 정상 도구 승인 절차를 거쳐 임시 계정과 합성 프로젝트·연결·이벤트·초안만 생성했다. 검증 환경은 루프백 Next.js, Playwright Chromium, Node 24.23.0과 실제 Supabase였다. 원격 마이그레이션 및 앞선 A/B 통합 검증은 반복하지 않았다.

| 검증 | 실제 결과 | 판정 |
| --- | --- | --- |
| Unity Editor 6000.6.7f1 | 사용자는 Unity 라이선스가 이미 활성화되어 있다고 확인했다. 당시 격리 배치 프로세스는 라이선스 확인 단계에서 종료 코드 198을 반환했고, 같은 환경의 CLI 조회에서 `LICENSE_NOT_ACTIVE`가 표시됐다. 배치 환경이 활성 라이선스를 인식하지 못한 원인은 미확인이다. 해당 실행의 패키지 로드, 연결, 실제 스크립트 이벤트와 재연결 화면은 미검증이다. | **미검증** |
| Unity 수집 API의 합성 대조 | 합성 `script.changed` 이벤트 한 건을 실제 수집 API로 전송했다. 원격 DB와 페이지를 새로고침하지 않은 소유자 타임라인에 반영됐고 공개 활동일은 1일이었다. 연결 폐기 뒤 같은 토큰 요청은 HTTP 401이었다. | **통과 · 합성 입력** |
| Codex CLI 0.174.0 | 기존 신뢰된 Stop Hook을 통해 실제 CLI 응답 종료에 UUID만 있는 요청 한 건을 보냈다. HTTP 200과 동일 UUID의 비공개 DB 행을 확인했다. Chromium 공개 화면에 Codex 1건이 표시됐다. 폐기 토큰 재전송은 HTTP 401이었다. | **통과 · 실제 CLI와 모델** |
| Claude Code 2.1.322 | 기존 계정의 실모델 요청은 한도 또는 결제 관련 오류로 종료됐고 Hook 전송은 관측되지 않았다. 격리 설정에서 루프백 모델 응답 한 건으로 네이티브 Stop Hook을 실행하자 UUID만 있는 실제 원격 요청 한 건이 HTTP 200으로 성공했다. 같은 UUID의 비공개 행, 공개 화면의 Claude Code 1건, 폐기 토큰의 HTTP 401을 확인했다. | **부분 통과 · 실제 Hook과 모의 모델** |
| Gemini 3.5 Flash-Lite | 동의 누락은 HTTP 400이었다. 기존 무료 설정에서 합성 이벤트의 종류별 건수만 전송해 실제 Gemini API를 1회 호출했다. 앱이 HTTP 201을 반환했고 비공개 AI 초안이 소유자의 Chromium 화면에 표시됐다. 공개 전환 후에도 익명 PostgREST로 초안을 조회할 수 없었다. | **통과 · 실제 Gemini와 합성 집계** |

각 실행을 UUID, 합성 이메일, 프로젝트 소유자와 이름으로 식별했다. 원격 데이터는 해당 범위만 삭제했다. 테스트 계정·프로젝트·연결·Unity 이벤트·AI 이벤트·일지/초안 모두 잔존 0건이었다. 각 실행 전후 `public`, `private`, `auth`, `storage`의 56개 테이블 행 수와 해시가 일치했다. 자격 증명은 프로세스에만 전달했고 저장소에는 기록하지 않았다.

주 실행은 Node에서 로컬 임시 검사 스크립트를 호출하고, Playwright로 루프백 웹을 열어 수행했다. 읽기 검증에는 Supabase CLI 3.5.0의 `db query --remote=zcbrkigurdaquqjclreh --read-only`를 사용했다. 공개 집계는 방문자 화면의 **개발 현황** 탭에서 확인했다. 첫 두 실행의 화면 선택자 오류는 해당 탭과 실제 목록 요소를 지정해 재검증했다.

## 남은 실제 도구 확인

1. 후속 검증이 승인되면 이미 활성화된 라이선스로 Unity Hub에서 Unity 6000.6.7f1 임시 프로젝트를 연다. Editor가 초기화된 뒤 새 임시 DevTrace 토큰으로 확인한다. 배치 실행을 사용하는 경우 Hub 실행과 라이선스 인식 차이를 먼저 확인한다.
2. 임시 프로젝트의 Package Manager에서 **Add package from disk**를 선택해 `packages/unity/package.json`을 추가한다. **Tools → DevTrace**에서 승인된 루프백 주소와 Unity 토큰을 넣고 **Start collecting**을 누른다. `Assets` 아래 합성 C# 스크립트 하나를 수정하고 소유자 타임라인과 공개 활동일이 갱신되는지 확인한다. 웹에서 연결을 폐기하고 한 번 더 수정한 뒤 Editor의 재연결 안내와 새 원격 행 0건을 확인한다. [패키지 사용법](../packages/unity/README.md)
3. Claude Code는 기존 계정으로 정상 응답이 가능한 상태에서 격리 폴더에 Stop Hook과 임시 Claude 토큰을 설정한다. 도구 실행 없이 짧은 합성 프롬프트 1회에 대해 실모델 응답 완료, 실제 수집 HTTP 200과 공개 집계 1건을 확인한다. 이후 연결을 폐기하고 임시 계정과 프로젝트를 정리한다. [AI 도구 연동 절차](../integrations/ai/README.md)

## 과제 시연 판정

- **GO** — 로컬 웹, Codex 실제 수집, Gemini 실제 비공개 초안 생성, Claude Code의 네이티브 Hook과 모의 모델을 사용한 수집 시연.
- **CONDITIONAL GO** — 실제 Unity Editor와 Claude 실모델을 포함한 전체 시연. 실제 Editor 기록 전송과 Claude 실모델 응답 후 수집은 후속 검증으로 남긴다.

별도 유료 서비스, GitHub Push와 Vercel 배포는 진행하지 않았다.
