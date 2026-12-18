import { useState } from "react";
import { Check, ClipboardList, MessageSquareText, RotateCcw, Undo2 } from "lucide-react";
import { CopyButton } from "../ui";
import { checks, useMatchLog, type Match } from "./match";

function Checklist({ match }: { match: Match }) {
  const { log, update, saveFailed } = useMatchLog(match, "checks");
  const [previous, setPrevious] = useState<number[]>([]);
  return (
    <section className="tool-panel checklist" aria-labelledby="check-title">
      <div className="tool-heading">
        <h2 id="check-title"><ClipboardList size={21} />방송 전 체크리스트</h2>
        <span className="progress-text" role="status">{log.length} / {checks.length}</span>
      </div>
      <progress aria-label="방송 준비 진척도" max={checks.length} value={log.length} />
      <ul>
        {checks.map(([title, detail], i) => {
          const done = log.includes(i);
          return (
            <li key={title}>
              <label>
                <input type="checkbox" name={`preparation-${i}`} autoComplete="off" checked={done} onChange={() => {
                  setPrevious([]);
                  update(done ? log.filter(n => n !== i) : [...log, i]);
                }} />
                <span className="check-mark" aria-hidden="true">{done && <Check size={16} strokeWidth={3} />}</span>
                <span><strong>{title}</strong><small>{detail}</small></span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="check-actions">
        <p>{saveFailed ? "이 브라우저에서 저장할 수 없어요." : log.length === checks.length ? "모든 준비를 마쳤어요!" : "대진별로 이 브라우저에 저장돼요."}</p>
        {previous.length > 0 && !log.length ? (
          <button type="button" className="link-button" onClick={() => { update(previous); setPrevious([]); }}><Undo2 size={16} />되돌리기</button>
        ) : (
          <button type="button" className="link-button" disabled={!log.length} onClick={() => { setPrevious(log); update([]); }}><RotateCcw size={16} />초기화</button>
        )}
      </div>
    </section>
  );
}

export function Preparation({ match }: { match: Match }) {
  const duel = `${match.left} vs ${match.right}`;
  const templates = [
    ["방송 제목", `[마스터 듀얼 드래프트 제로] ${duel} | 4인 팀전 · 3선승제`],
    ["채팅 고정 공지", `지금은 ${duel} 경기 중이에요! 듀얼 중에는 훈수와 조언, 상대 방송 정보 공유를 삼가 주세요. 두 팀을 향한 응원은 언제든 환영해요!`],
    ["대회 소개", "마스터 듀얼 드래프트 제로는 32명이 8팀으로 나뉘어 겨루는 카드 대회예요. 각 팀에서 4명이 한 번씩 출전하고, 2:2 동점이면 팀장이 지명한 선수끼리 결정전을 펼쳐요. 총 상금은 100만원이고 본선은 12월 18일부터 20일까지 매일 저녁 7시에 시작해요."],
  ];
  return (
    <div className="prep-grid">
      <section className="tool-panel templates" aria-labelledby="templates-title">
        <div className="tool-heading"><h2 id="templates-title"><MessageSquareText size={21} />방송용 문구</h2></div>
        {templates.map(([title, text]) => (
          <div className="template-row" key={title}>
            <div><h3>{title}</h3><CopyButton text={text} subject={title} /></div>
            <p>{text}</p>
          </div>
        ))}
      </section>
      <Checklist match={match} />
    </div>
  );
}
