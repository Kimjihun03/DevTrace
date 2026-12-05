# DevTrace Unity Editor 패키지 (설계 단계)

아직 C# 코드나 설치 가능한 UPM manifest는 없다. 구현할 때 package.json과 Editor 전용 asmdef/설정 창/이벤트 수집기/제한된 전송 큐를 추가한다.

설계·설치 예정 절차·검증 기준은 [Unity 연동 문서](../../docs/UNITY_INTEGRATION.md)를 따른다. 첫 범위는 script.changed, play.entered, play.exited다.
