import Link from 'next/link';
import { getOptionalUser } from '@/lib/supabase/server';

const observedDays = new Set([2, 3, 5, 8, 9, 10, 14, 16, 19, 21, 22, 23, 24, 27, 30]);

export default async function Home() {
  const user = await getOptionalUser();
  return <main className="content home">
    <div className="hero">
      <div className="hero-copy">
        <h1>게임이 만들어지는 과정을 만나보세요.</h1>
        <p>공개 프로젝트의 개발 활동과 개발자가 직접 공개한 일지를 살펴보고, 궁금한 점은 댓글이나 피드백으로 남겨보세요.</p>
        <div className="actions"><Link className="button-link" href="/explore">공개 프로젝트 살펴보기</Link>{!user && <Link className="secondary-link" href="/auth/login">로그인</Link>}</div>
      </div>
      <section className="activity-preview" aria-labelledby="activity-preview-title">
        <p className="label">예시 데이터</p>
        <h2 id="activity-preview-title">최근 30일 개발 활동</h2>
        <strong>{observedDays.size}<span>일 관측</span></strong>
        <ol className="activity-calendar" aria-label="예시 활동 달력">
          {Array.from({ length: 30 }, (_, i) => {
            const active = observedDays.has(i + 1);
            return <li key={i} data-active={active}><span>{i + 1}</span><span className="sr-only">{active ? ' 활동 관측' : ' 활동 미관측'}</span></li>;
          })}
        </ol>
        <p className="calendar-legend"><span><i data-active="true" /> 활동 관측</span><span><i /> 활동 미관측</span></p>
      </section>
    </div>
    <section className="home-features" aria-label="공개 정보의 종류">
      <div><h2>자동 공개 개발 현황</h2><p>공개에 동의한 프로젝트의 활동 날짜, 연결 도구와 관측 패턴을 집계해 표시합니다.</p></div>
      <div><h2>개발자가 공개한 일지</h2><p>개발자가 공개할 기록을 선택하고 맥락을 설명합니다. AI 초안도 검토 후에만 공개됩니다.</p></div>
    </section>
  </main>;
}
