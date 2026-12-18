import { useEffect } from "react";
import { Clapperboard, ChevronDown, Image, MonitorPlay } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { pairings } from "../tournament";
import { getMatch, lastChoice, lastMatch, teams, type Match } from "../studio/match";
import { Preparation } from "../studio/Preparation";
import { BroadcastScreen, MediaKit, Scoreboard } from "../studio/Graphics";
import "../studio/studio.css";

const tabs = [
  { code: "prepare", name: "방송 준비", icon: Clapperboard },
  { code: "score", name: "점수판", icon: MonitorPlay },
  { code: "assets", name: "방송 자료", icon: Image },
];

function MatchChooser({ match, change }: { match: Match; change: (code: string) => void }) {
  const a = teams.indexOf(match.left);
  const b = teams.indexOf(match.right);
  return (
    <div className="match-chooser">
      <label>
        <span>대진 선택</span>
        <select name="match" autoComplete="off" value={match.custom ? "custom" : match.code} onChange={e => {
          change(e.target.value === "custom" ? `${a}-${b}` : e.target.value);
        }}>
          {pairings.map((pair, i) => <option value={String(i + 1)} key={pair[0]}>{pair.join(" vs ")}</option>)}
          <option value="custom">두 팀 직접 선택</option>
        </select>
        <ChevronDown size={18} />
      </label>
      {match.custom && (
        <div className="custom-match">
          {[a, b].map((teamId, i) => (
            <label key={i}>
              <span>{i === 0 ? "왼쪽 팀" : "오른쪽 팀"}</span>
              <select name={i === 0 ? "left" : "right"} autoComplete="off" value={teamId} onChange={e => change(i === 0 ? `${e.target.value}-${b}` : `${a}-${e.target.value}`)}>
                {teams.map((team, id) => <option key={id} value={id} disabled={id === (i === 0 ? b : a)}>{team}</option>)}
              </select>
              <ChevronDown size={16} />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function Streamer() {
  const [params, setParams] = useSearchParams();
  const match = getMatch(params.get("match") ?? lastMatch());
  const view = tabs.find(t => t.code === params.get("view"))?.code ?? "prepare";

  useEffect(() => {
    try { localStorage.setItem(lastChoice, match.code); } catch { /* URL selection still works. */ }
  }, [match.code]);

  return (
    <main className="studio" id="content">
      <div className="shell">
        <div className="studio-head">
          <div>
            <h1 className="section-title">스트리머 도구</h1>
            <p>대진을 선택하면 방송 문구와 점수판, 대기 화면에 두 팀 이름이 들어가요.</p>
          </div>
          <MatchChooser match={match} change={code => setParams({ view, match: code }, { replace: true, preventScrollReset: true })} />
        </div>
        <nav aria-label="스트리머 도구" className="studio-tabs">
          {tabs.map(({ code, name, icon: Icon }) => (
            <Link key={code} preventScrollReset aria-current={view === code ? "page" : undefined}
              to={`?match=${match.code}&view=${code}`}><Icon size={18} />{name}</Link>
          ))}
        </nav>
        <div key={match.code}>
          {view === "prepare" && <Preparation match={match} />}
          {view === "score" && <Scoreboard match={match} />}
          {view === "assets" && <MediaKit match={match} />}
        </div>
      </div>
    </main>
  );
}

export function Broadcast() {
  const [params] = useSearchParams();
  const match = getMatch(params.get("match"));
  return <BroadcastScreen key={match.code} match={match} />;
}
