# Supabase 연결 경계

현재 SDK 의존성만 선언했으며 네트워크 제한으로 설치하지 못했다. 실제 클라이언트·인증은 다음 단계다.

- `client.ts`: createBrowserClient, publishable key만 사용.
- `server.ts`: 요청마다 createServerClient 생성, cookies 연동. 인증은 검증된 사용자 정보로 판단.
- `src/proxy.ts`: 공식 SSR 문서에 맞춘 토큰 갱신. 개인화 응답 캐싱 금지.
- 서버 전용 ingestion 코드는 일반 사용자 SSR 클라이언트와 분리. secret key를 클라이언트 모듈에서 import하지 않는다.
- 키가 없어도 현재 안내 페이지는 렌더링 가능해야 한다.
- DB 적용 후 생성한 타입을 사용하며 손으로 DB 타입을 중복 관리하지 않는다.
