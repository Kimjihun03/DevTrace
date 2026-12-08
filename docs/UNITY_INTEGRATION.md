# Unity 연동 설계 및 향후 설치 절차

## 현재 상태

Editor 전용 UPM 패키지를 구현했다. Windows 자격 증명 관리자 연동 및 소스 컴파일은 확인했으며 실제 Editor 실행 검증은 라이선스 활성화 대기다. 현재 설치·중지·토큰 보관 동작은 [패키지 README](../packages/unity/README.md), 실행 결과는 [TEST_REPORT](TEST_REPORT.md)를 따른다.

## 구현 선택

Editor 전용 UPM 패키지 `com.devtrace.editor`로 만든다. Editor asmdef는 Editor 플랫폼만 포함한다. 런타임 빌드에 토큰/코드가 들어가지 않아야 한다.

- `AssetPostprocessor.OnPostprocessAllAssets`: importedAssets의 .cs 변경 감지. 콜백이 원본 저장 횟수와 동일하다는 보장은 하지 않는다. 기본은 script.changed로 묶는다.
- `EditorApplication.playModeStateChanged`: EnteredPlayMode와 EnteredEditMode만 기록하여 전이 중복을 피한다.
- InitializeOnLoad/AssemblyReloadEvents로 도메인 재로드 전 큐 보존, 재로드 후 핸들러를 한 번만 등록한다. Domain Reload 비활성화 경우도 테스트한다.
- FileSystemWatcher는 우선 제외한다. 엔진 콜백으로 부족한 변경만 추후 검증한다.
- UnityWebRequest.SendWebRequest와 EditorApplication.update로 완료를 확인하고 동기 Wait/Sleep을 사용하지 않는다.
- 컴파일/빌드 결과·에셋·씬·프리팹은 기본 루프 검증 후 추가한다.

## 큐와 개인정보

콜백에서는 메타데이터를 큐에 추가한다. 동일 자산 변경은 2초 동안 묶고, 5초 또는 50개마다 전송하는 값을 먼저 시험한다. UUID는 큐에 넣을 때 생성하고 재시도에서 유지한다. Unity GUID는 로컬에서 무작위 UUID에 매핑한다. 전송 본문에는 무작위 UUID를 쓰며 절대 경로·파일명·코드·오류 전문은 제외한다.

큐는 프로젝트의 Git 제외 로컬 영역에 원자적 파일 교체로 저장한다. 최대 1,000개/2 MiB, 초과 시 오래된 이벤트를 조용히 버리지 말고 누락 수와 경고를 기록한다. 파일 손상은 격리하고 사용자에게 알린다. 7일 초과 이벤트는 서버 계약에 맞춰 만료 처리한다.

네트워크 실패/5xx는 2초부터 최대 60초 지수 백오프+jitter, 429는 Retry-After를 따른다. 401은 재시도를 멈추고 재연결을 요청한다. 400/409는 무한 재전송하지 않고 오류 항목을 격리한다. 응답 유실 후 재전송으로 중복이 생기지 않는지 검증한다.

기록 중지는 수집·재시도를 즉시 중단하고 진행 중 요청을 취소한다. 이미 서버에 도착한 요청은 되돌릴 수 없음을 표시한다. 남은 큐는 재개 시 사용자에게 처리 상태를 보여주고 임의로 다른 연결에 보내지 않는다. 중지 상태는 로컬 영속 저장한다. 시작/중지 이벤트 전달 실패 시 웹은 마지막 수신과 미수집 상태를 구분하고 계속 기록 중이라고 단정하지 않는다.

토큰은 기본 세션 메모리에만 보관하고 파일/EditorPrefs/패키지/소스에 저장하지 않는다. 영속 연결이 필요하면 OS 자격증명 저장소를 검토한 후 도입한다. 도메인 재로드 시 재입력이 필요한지 기술 검증에서 확인하고 UX를 결정한다.

웹 토큰은 개발 이벤트 전송 용도로만 사용한다. 향후 Editor는 `dt_unity_` 토큰을 HTTPS `Authorization: Bearer` 헤더로 전송하고 로그·오류 메시지에도 남기지 않는다. 서버는 토큰에서 연결·프로젝트를 결정한다. 큐에서 생성한 `event_id`를 네트워크 실패 후에도 유지하고, 서버는 기존 `(connection_id, event_id)` 유일 제약조건으로 중복을 차단한다. 토큰 재발급은 새 연결이므로 이전 연결 큐는 새 연결로 자동 이전하지 않는다.

## 구현 후 설치 절차

1. 웹에서 본인 프로젝트와 Unity 연결을 생성하고 토큰을 한 번 복사한다.
2. Unity Package Manager의 로컬 패키지 추가에서 향후 `packages/unity/package.json`을 선택한다.
3. DevTrace EditorWindow에서 HTTPS 서비스 주소와 토큰을 입력한다. 로컬 개발만 loopback HTTP를 허용한다.
4. 수집 범위를 확인하고 명시적으로 기록 시작을 누른다.
5. 스크립트 수정/Play 진입·종료 후 서버 저장과 소유자 웹 반영을 확인한다.

## 검증 목표

통제된 환경에서 95% 이벤트가 10초 이내 웹에 표시되는 것을 초기 목표로 둔다(달성 미확인). 콜백 p95 2ms 이하, 1,000개 큐에서도 UI 멈춤 없음, 무연결 재시도 폭증 없음, 에디터 종료/재로드/재연결 시 중복·유실 계측. 수치는 실제 Profiler 측정 뒤 조정한다.

공식 참고: [AssetPostprocessor](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AssetPostprocessor.OnPostprocessAllAssets.html), [Play Mode](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/EditorApplication-playModeStateChanged.html). 설치된 6000.6의 세부 동작은 실제 Editor에서 추가 확인해야 한다.

## Unity 스크립트 식별자와 이전 내용 재관측

스크립트 GUID와 무작위 UUID 및 최근 해시 두 개는 Library/DevTrace/state.json의 로컬 필드에만 보관한다. 변경 이벤트와 내용 재관측 이벤트는 동일한 큐 스냅샷에 기록된다. 발행 전 로컬 기록을 백업할 때에도 프로젝트 저장소에 추가하지 않는다. 복제본은 Unity가 부여한 별도 GUID로 식별하고, 이동·이름 변경은 같은 GUID를 유지하는 범위에서 추적한다. 매핑이 손실되거나 손상된 경우 이전 이력과 연결하지 않는다. 전체 상태 파일이 손상되면 기존 격리 절차가 적용되며, 격리된 파일의 미전송 큐는 자동 복구하지 않는다.

연속 상태 A → B → A → B는 내용 재관측 두 건으로 기록된다. 정상적인 실행 취소, 재실행, 디버깅에서도 내용 왕복이 나타날 수 있다. 클라이언트가 관측을 수정하거나 누락할 수 있으므로 이 이벤트만으로 진위나 작업 의도를 판정하지 않는다. 수집을 재시작할 때는 이전 비교 구간을 초기화한다. 큐 상한에 도달해 두 이벤트를 함께 넣을 수 없으면 두 건을 모두 누락 건수에 반영한다.

### 실제 Unity 검증 절차

1. 승인된 테스트 DB에 007을 적용하고 호환 웹 API를 실행한다. 테스트 Unity 프로젝트의 수집을 시작한 뒤 스크립트를 편집한다. 도메인 리로드·Editor 재실행·이동·이름 변경 후 직전 스크립트를 다시 편집해 asset_ref 유지 여부를 확인한다. 내용이 같은 재임포트는 이벤트를 생성하지 않아야 한다.
2. Unity에서 스크립트를 복제하고 편집해 기존 파일과 다른 asset_ref를 확인한다. 전송을 마친 테스트 프로젝트에서만 로컬 상태를 백업하고 scripts 필드를 초기화하거나 한 레코드를 손상시킨 후 다음 수정의 asset_ref를 대조한다. 이전 식별자 및 비교 상태가 다시 연결되지 않아야 한다.
3. 기준 상태 A에서 B, A, B를 차례로 저장하고 각 임포트가 끝날 때까지 기다린다. script.changed 3건과 script.content_revisited 2건을 확인한다. 두 종류가 별도 행으로 저장되며 일반 변경 횟수는 3건이다.
4. 왕복 쌍을 만든 상태에서 전송 응답만 잃게 한 뒤 네트워크를 복구한다. Editor를 재실행해도 큐의 두 event_id가 같으며, 재전송 결과는 duplicates 두 건이어야 한다. 오래된 플러그인과 이전 큐의 asset_ref 없는 요청도 확인한다. 네트워크 본문에서 원본 GUID, 내용 해시, 파일명, 경로 및 코드 원문이 없는지 확인한다.
