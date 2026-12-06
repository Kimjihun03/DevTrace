import Link from 'next/link';
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16 sm:px-12">
      <p className="mb-12 text-lg font-bold tracking-tight text-emerald-300">DevTrace <span className="ml-3 text-xs font-normal text-slate-400">인증·프로젝트 검증 단계</span></p>
      <nav aria-label="주 메뉴" className="mb-8 flex flex-wrap gap-6"><Link href="/auth/login">로그인</Link><Link href="/auth/signup">회원가입</Link><Link href="/projects">내 프로젝트</Link></nav>
      <p className="mb-4 text-sm text-emerald-200">게임이 완성되기 전부터 시작되는 이야기</p>
      <h1 className="max-w-3xl text-4xl leading-tight font-semibold sm:text-6xl">개발의 과정을 기록하고,<br />플레이어와 함께 나아갑니다.</h1>
      <p className="mt-7 max-w-2xl leading-8 text-slate-300">기록은 객관적으로, 공개는 선택적으로, 판단은 소비자가. 개발자가 선택해 공개한 기록과 피드백을 연결하는 게임 개발 커뮤니티를 준비하고 있습니다.</p>
      <section aria-label="현재 구현 상태" className="mt-14 rounded-2xl border border-white/15 bg-white/5 p-6">
        <h2 className="font-semibold">지금은 기반을 만드는 중입니다</h2>
        <p className="mt-3 leading-7 text-slate-300">회원가입·로그인·프로젝트 등록 및 조회를 검증하는 단계입니다. 실제 프로젝트 저장은 DB 설정 후 사용할 수 있습니다. Unity 수집, 실시간 타임라인, 시연 모드는 아직 구현되지 않았습니다.</p>
        <p className="mt-3 text-sm text-emerald-200">첫 검증 목표: Unity 스크립트 변경 → 비공개 이벤트 저장 → 개발자 화면 실시간 반영</p>
      </section>
      <p className="mt-8 text-xs leading-6 text-slate-400">개발 기록은 창작 과정의 참고 정보이며, 원작자 여부·AI 미사용·게임 품질을 인증하지 않습니다.</p>
    </main>
  );
}
