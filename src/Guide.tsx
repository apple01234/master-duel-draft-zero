import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { BadgeCheck, ChevronDown, ChevronRight, Clapperboard, Clock3, Gavel, Layers, MonitorPlay, Radio, Swords, Users } from "lucide-react";
import { pairings, rules, tiers } from "./tournament";
import { CopyButton, Modal, SearchBox } from "./ui";

const matchList = ["[마스터 듀얼 드래프트 제로] 본선 대진표", ...pairings.map(pair => pair.join(" vs "))].join("\n");
const matchNote = "본선은 매일 19:00에 시작해요. 팀별 경기 시각은 따로 공지되지 않으니 앞 경기의 진행 상황을 확인해 주세요.";

function Teams({ number }: { number: number }) {
  const [left, right] = pairings[number - 1];
  return <span className="match-pair" translate="no"><b>{left}</b><i>VS</i><b>{right}</b></span>;
}

function MatchDetails({ number, close }: { number: number; close: () => void }) {
  return (
    <Modal title="본선 대진" close={close}>
      <div className="duel-preview"><Teams number={number} /></div>
      <p>{matchNote}</p>
      <div className="dialog-actions">
        <Link className="action" to={`/streamer?match=${number}`}><Clapperboard size={17} />방송 준비</Link>
        <Link className="action highlight" to={`/streamer?match=${number}&view=score`}><MonitorPlay size={17} />점수판 열기</Link>
      </div>
    </Modal>
  );
}

export function Matchups() {
  return (
    <section className="guide-section" id="matches" aria-labelledby="matches-title">
      <div className="section-head">
        <h2 className="section-title" id="matches-title">본선 대진표</h2>
        <CopyButton label="대진표 복사" text={matchList} />
      </div>
      <div className="match-grid">
        {pairings.map(([left, right], index) => (
          <div className="match-row" key={left}>
            <Link to={`/streamer?match=${index + 1}`} className="match" aria-label={`${left} 대 ${right} 방송 준비`}>
              <Teams number={index + 1} />
              <span className="match-link"><Clapperboard size={17} />방송 준비</span>
            </Link>
            <Link to={`/streamer?match=${index + 1}&view=score`} className="match-link score-link" aria-label={`${left} 대 ${right} 점수판`}>
              <MonitorPlay size={17} />점수판
            </Link>
          </div>
        ))}
      </div>
      <p className="section-note"><Clock3 size={17} />{matchNote}</p>
    </section>
  );
}

function simplify(text: string) {
  return text.toLowerCase().replace(/\s+/g, "");
}

// Map a space-insensitive match back to the displayed Korean text.
function highlight(text: string, query: string, index = simplify(text).indexOf(query)) {
  if (!query || index < 0) return text;
  const letters = [...text.matchAll(/\S/g)];
  const start = letters[index].index;
  const end = letters[index + query.length - 1].index + 1;
  return <>{text.slice(0, start)}<mark>{text.slice(start, end)}</mark>{text.slice(end)}</>;
}

function NoResults({ query, label, reset }: { query: string; label: string; reset: () => void }) {
  return (
    <div className="no-results">
      <p role="status">‘<bdi>{query.trim()}</bdi>’ 검색 결과가 없어요.</p>
      <button type="button" className="control" onClick={reset}>{label} 전체 보기</button>
    </div>
  );
}

// Only captains are associated with a team in the published pairings.
const matchNumbers = new Map(pairings.flatMap((pair, index) => pair.map(team => [team, index + 1] as const)));
const consonants = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const roster = tiers.map(({ tier, role, players }) => ({
  tier, role,
  players: players.map(([name, rank]) => {
    const key = simplify(name);
    const initials = key.replace(/[가-힣]/g, char => consonants[Math.floor((char.charCodeAt(0) - 0xac00) / 588)]);
    const match = tier === "A" ? matchNumbers.get(`${name}팀`) : undefined;
    return { name, rank, match, key, initials };
  }),
}));

export function Players() {
  const [query, setQuery] = useState("");
  const [match, setMatch] = useState<number | null>(null);
  const { search } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const filter = tiers.find(group => group.tier === params.get("tier"))?.tier ?? "";
  function chooseTier(value: string) {
    if (value) params.set("tier", value);
    else params.delete("tier");
    navigate({ search: params.toString(), hash: "#players" }, { replace: true, preventScrollReset: true });
  }
  const q = simplify(query);
  const groups = roster.filter(group => !filter || group.tier === filter).map(group => ({
    ...group,
    players: group.players.flatMap(({ name, rank, match, key, initials }) => {
      const term = match && q.length > 1 && q.endsWith("팀") ? q.slice(0, -1) : q;
      let index = key.indexOf(term);
      if (index < 0) index = initials.indexOf(term);
      if (index < 0 && name === "쟝함쟝") index = "장함쟝".indexOf(term);
      return index < 0 ? [] : [{ name, rank, match, term, index }];
    }),
  })).filter(group => group.players.length);
  const count = groups.reduce((n, group) => n + group.players.length, 0);
  return (
    <section className="guide-section" id="players" aria-labelledby="players-title">
      <div className="section-head">
        <h2 className="section-title" id="players-title">참가자 <span className="count" aria-live="polite">{count}명</span></h2>
        <div className="player-tools">
          <label className="tier-picker">
            <span className="sr-only">참가자 티어</span>
            <select name="tier" autoComplete="off" value={filter} onChange={e => chooseTier(e.target.value)}>
              <option value="">전체 티어</option>
              {tiers.map(({ tier, role }) => <option key={tier} value={tier}>{tier} · {role}</option>)}
            </select>
            <ChevronDown size={16} />
          </label>
          <SearchBox label="닉네임 검색" placeholder="닉네임·초성 검색…" name="nickname" value={query} change={setQuery} />
        </div>
      </div>
      <div className="tier-columns">
        {groups.map(({ tier, role, players }) => (
          <div className={`tier tier-${tier}`} key={tier}>
            <h3><b>{tier}</b> {role}</h3>
            <ul>{players.map(({ name, rank, match, term, index }) => {
              const details = <><span translate="no">{highlight(name, term, index)}</span><span className="player-rank">{rank}</span></>;
              return (
                <li key={name}>
                  {match !== undefined ? (
                    <button type="button" className="player" aria-label={`${name} ${rank} 본선 대진 보기`} aria-haspopup="dialog" onClick={() => setMatch(match)}>
                      {details}<span className="player-duel">대진<ChevronRight size={15} /></span>
                    </button>
                  ) : <div className="player">{details}</div>}
                </li>
              );
            })}</ul>
          </div>
        ))}
      </div>
      {count === 0 && <NoResults query={query} label="참가자" reset={() => { setQuery(""); chooseTier(""); }} />}
      {match !== null && <MatchDetails number={match} close={() => setMatch(null)} />}
    </section>
  );
}

const icons = [Radio, Layers, Swords, Clock3, Gavel, Users, BadgeCheck];

export function Rules() {
  const { hash, key } = useLocation();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string[]>(["stream"]);
  const q = simplify(query);

  useEffect(() => {
    if (!hash.startsWith("#rule-")) return;
    setQuery("");
    setExpanded([hash.slice(6)]);
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);

  const filtered = rules.filter(rule => simplify([rule.title, ...rule.lines].join(" ")).includes(q));
  function search(value: string) {
    setQuery(value);
    setExpanded(simplify(value) ? rules.map(rule => rule.id) : ["stream"]);
  }
  function toggle(id: string) {
    setExpanded(open => open.includes(id) ? open.filter(i => i !== id) : [...open, id]);
  }
  return (
    <section className="guide-section" id="rules" aria-labelledby="rules-title">
      <div className="section-head">
        <h2 className="section-title" id="rules-title">대회 규정 <span className="count" aria-live="polite">{q ? `${filtered.length}개` : ""}</span></h2>
        <SearchBox label="규정 검색" name="rule" value={query} change={search} />
      </div>
      <div className="rules-list">
        {filtered.map(rule => {
          const Icon = icons[rules.indexOf(rule)];
          const open = expanded.includes(rule.id);
          return (
            <div key={rule.id} className="rule" id={`rule-${rule.id}`}>
              <h3><button type="button" onClick={() => toggle(rule.id)} aria-expanded={open} aria-controls={`details-${rule.id}`}>
                <Icon size={20} /><span>{highlight(rule.title, q)}</span><ChevronDown size={20} />
              </button></h3>
              <ul id={`details-${rule.id}`} hidden={!open}>
                {rule.lines.map(line => <li key={line}>{highlight(line, q)}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
      {!filtered.length && <NoResults query={query} label="규정" reset={() => search("")} />}
    </section>
  );
}
