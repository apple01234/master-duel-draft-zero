import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  BookOpen, CalendarDays, CalendarPlus, ChevronRight, Clock3, Download, Image as Poster,
  MonitorPlay, Swords, Timer, Trophy, Users,
} from "lucide-react";
import { calendarEvents, stages, type Stage } from "../tournament";
import { Modal } from "../ui";
import { Matchups, Players, Rules } from "../Guide";
import { CalendarOptions } from "../Calendar";

const finals = stages[2];
const prizes = [["우승", 40], ["준우승", 30], ["3위", 20], ["우승팀 MVP", 10]] as const;

function Hero() {
  return (
    <section id="intro" className="hero" aria-label="대회 소개">
      <picture className="hero-scene">
        <source media="(max-width:580px)" srcSet="/arena-mobile.webp" />
        <img alt="" width="2600" height="1030" src="/arena.webp" fetchPriority="high" />
      </picture>
      <h1 translate="no">
        <img className="hero-title" src="/draft-zero.webp" width="1392" height="506" alt="" fetchPriority="high" />
        <span className="hero-korean"><i />마스터 듀얼 드래프트 제로<i /></span>
      </h1>
      <ul className="hero-facts">
        <li><CalendarDays size={19} /><span>본선 <b>{finals.start[0]}<span className="date-dash">–</span>{finals.end[0]}</b></span></li>
        <li><Users size={19} /><span>8팀 32명</span></li>
        <li><Trophy size={19} /><span>총 상금 <b>100만원</b></span></li>
      </ul>
      <div className="hero-actions">
        <Link className="hero-cta primary" to="/#matches"><Swords size={20} />대진표 보기</Link>
        <Link className="hero-cta" to="/streamer"><MonitorPlay size={20} />스트리머 도구</Link>
      </div>
    </section>
  );
}

function Dates({ stage }: { stage: Stage }) {
  return (
    <span className="stage-dates">
      {stage.start[0]}<small>({stage.start[1]})</small>
      {"end" in stage && <><span className="dash">–</span>{stage.end[0]}<small>({stage.end[1]})</small></>}
    </span>
  );
}

// Use the scheduled date in Korea, not the viewer's clock or an assumed live status.
const koreanDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });

function stageForToday(now: number) {
  const date = koreanDate.format(now).replaceAll("-", ".");
  return stages.find(item => date >= `2026.${item.start[0]}` &&
    date <= `2026.${"end" in item ? item.end[0] : item.start[0]}`)?.id;
}

const minute = 60_000;

function useScheduleClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const time = Date.now();
      setNow(time);
      timer = window.setTimeout(refresh, minute - time % minute);
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return now;
}

function NextStart({ now, name, start }: { now: number; name: string; start: number }) {
  const remaining = Math.ceil((start - now) / minute);
  const hours = Math.floor(remaining / 60);
  const minutes = remaining % 60;
  const day = koreanDate.format(start) === koreanDate.format(now) ? "오늘" : "내일";
  return (
    <div className="next-start" role="timer">
      <Timer size={18} />
      <time dateTime={new Date(start).toISOString()}>{day} 19:00</time>
      <span>{name}까지</span>
      <strong>
        {hours > 0 && <span><b>{hours}</b>시간</span>}
        {minutes > 0 && <span><b>{minutes}</b>분</span>}
      </strong>
    </div>
  );
}

function Schedule() {
  const [stage, setStage] = useState<Stage | null>(null);
  const [calendar, setCalendar] = useState(false);
  const now = useScheduleClock();
  const today = stageForToday(now);
  const next = calendarEvents.find(({ startsAt }) => startsAt !== null && startsAt > now && startsAt - now <= 1440 * minute);
  return (
    <section id="schedule" className="schedule-section" aria-labelledby="schedule-title">
      <div className="section-head">
        <div className="schedule-heading">
          <h2 className="section-title" id="schedule-title">대회 일정 <span className="season">2026년 12월<span> · 한국 시간</span></span></h2>
          {next?.startsAt != null && <NextStart now={now} name={next.name} start={next.startsAt} />}
        </div>
        <button className="control" type="button" aria-haspopup="dialog" onClick={() => setCalendar(true)}><CalendarPlus size={17} />캘린더에 추가</button>
      </div>
      <div className="schedule-grid">
        {stages.map(item => (
          <button type="button" className={`stage ${item.id}`} key={item.id} onClick={() => setStage(item)}
            aria-haspopup="dialog" aria-current={today === item.id ? "date" : undefined}>
            <img src={`/${item.id}.webp`} alt="" width="512" height="512" />
            <span className="stage-info">
              <span className="stage-name">{item.title}{today === item.id && <strong>오늘</strong>}</span>
              <Dates stage={item} />
              <span className="stage-time"><Clock3 size={16} />{item.time}</span>
            </span>
            <ChevronRight className="stage-go" size={19} />
          </button>
        ))}
      </div>
      {stage && (
        <Modal title={stage.title} close={() => setStage(null)}>
          <div className={`stage-detail ${stage.id}`}>
            <img src={`/${stage.id}.webp`} width="108" height="108" alt="" />
            <div><Dates stage={stage} /><span className="stage-time"><Clock3 size={16} />{stage.time}</span></div>
          </div>
          <p>{stage.description}</p>
          <p>{stage.note}</p>
          <div className="dialog-actions">
            <button type="button" className="control" onClick={() => { setStage(null); setCalendar(true); }}><CalendarPlus size={17} />캘린더에 추가</button>
            <Link className="action highlight" onClick={() => setStage(null)} to={`/#rule-${stage.rule}`}><BookOpen size={17} />규정 보기</Link>
          </div>
        </Modal>
      )}
      {calendar && <Modal title="캘린더에 추가" close={() => setCalendar(false)}><CalendarOptions upcoming={next?.id} /></Modal>}
    </section>
  );
}

function Overview() {
  const [poster, setPoster] = useState(false);
  return (
    <section className="guide-section overview" aria-labelledby="overview-title">
      <div className="section-head">
        <h2 className="section-title" id="overview-title">대회 안내</h2>
        <button type="button" className="control" aria-haspopup="dialog" onClick={() => setPoster(true)}><Poster size={17} />포스터 보기</button>
      </div>
      <div className="overview-panes">
        <div>
          <h3><Swords size={22} />경기 방식 <strong>4인 팀전 · 3선승제</strong></h3>
          <dl className="facts">
            <div><dt>팀 구성</dt><dd>팀장이 경매로 부팀장, C·D티어 각 1명씩 영입</dd></div>
            <div><dt>싱글 덱</dt><dd>스크림부터 본선까지 한 사람당 하나의 덱만 사용</dd></div>
            <div><dt>출전 방식</dt><dd>1~4라운드에 한 명씩 출전, 3승을 먼저 거두면 승리</dd></div>
            <div><dt>2:2 동점</dt><dd>각 팀장이 지명한 선수끼리 마지막 1:1 듀얼</dd></div>
          </dl>
          <Link className="link-button" to="/#rules">전체 규정 보기 <ChevronRight size={16} /></Link>
        </div>
        <div>
          <h3><Trophy size={22} />상금 안내 <strong>총 100만원</strong></h3>
          <dl className="prizes">
            {prizes.map(([label, amount]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd><span className="prize-track" aria-hidden="true"><i style={{width: `${amount / prizes[0][1] * 100}%`}} /></span>
                  <b>{amount}<span>만원</span></b></dd>
              </div>
            ))}
          </dl>
          <p>상금은 네이버페이 상품권 또는 계좌이체로 지급할 예정이에요. 본선 중에는 시청자를 위한 상품 추첨도 열려요.</p>
        </div>
      </div>
      {poster && <Modal title="대회 포스터" close={() => setPoster(false)}>
        <a href="/draft-zero-poster.jpg" target="_blank" rel="noreferrer" className="poster-image"><img src="/draft-zero-poster.jpg" width="2048" height="2048" alt="드래프트 제로 대회 포스터 원본 크게 보기 (새 창)" /></a>
        <p>참가 안내는 치지직 사이룬 채널의 최근 커뮤니티 글을 확인해 주세요. 신청 인원이 많으면 참가가 제한될 수 있어요.</p>
        <a href="/draft-zero-poster.jpg" className="action highlight" download="드래프트제로_포스터.jpg"><Download size={18} />포스터 다운로드</a>
      </Modal>}
    </section>
  );
}

export default function Home() {
  return (
    <main id="content">
      <Hero />
      <div className="shell home-content">
        <Schedule />
        <Overview />
        <Matchups />
        <Players />
        <Rules />
      </div>
    </main>
  );
}
