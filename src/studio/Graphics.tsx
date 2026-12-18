import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, Plus, RotateCcw, Trophy, Undo2 } from "lucide-react";
import { Link } from "react-router";
import { CopyButton, Modal } from "../ui";
import { scoreOf, useMatchLog, type Match } from "./match";
import type { Artwork } from "./artwork";

const noScore: number[] = [];

function useArtwork(mode: Artwork, match: Match, rounds: number[] = noScore) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    const node = canvas.current!;
    import("./artwork").then(module => module.getPainter(mode)).then(draw => {
      if (current) {
        draw(node, match, rounds);
        setState("ready");
      }
    }).catch(() => { if (current) setState("failed"); });
    return () => { current = false; };
  }, [mode, match, rounds, retry]);

  function save() {
    canvas.current?.toBlob(blob => {
      if (!blob) { setState("failed"); return; }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${match.left}_${match.right}_${mode === "waiting" ? "방송대기" : "점수판"}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    }, "image/png");
  }

  const status = state === "failed" ? (
    <div className="art-error" role="alert">이미지를 불러오지 못했어요.
      <button type="button" className="control" onClick={() => { setState("loading"); setRetry(prev => prev + 1); }}>다시 시도</button>
    </div>
  ) : state === "loading" ? <span className="art-loading" role="status">이미지를 준비하고 있어요…</span> : null;
  return { canvas, ready: state === "ready", save, status };
}

export function Scoreboard({ match }: { match: Match }) {
  const { log: rounds, update, saveFailed } = useMatchLog(match, "rounds");
  const [reset, setReset] = useState(false);
  const { left, right, phase, winner } = scoreOf(rounds);
  const overlay = useArtwork("overlay", match, rounds);
  const names = [match.left, match.right];
  const result = winner === null ? phase : `${names[winner]} 승리`;
  const scoreText = `${match.left} ${left} : ${right} ${match.right}`;
  return (
    <section className="tool-panel scoring" aria-label="점수 기록">
      <div className="score-top">
        <p>3선승제</p>
        <div>
          <button className="link-button" type="button" onClick={() => update(rounds.slice(0, -1))} disabled={!rounds.length}><Undo2 size={16} />되돌리기</button>
          <button className="link-button reset-score" type="button" onClick={() => setReset(true)} disabled={!rounds.length} aria-haspopup="dialog"><RotateCcw size={16} />초기화</button>
        </div>
      </div>
      <div className="score-content">
        <h2 aria-live="polite" aria-atomic="true">
          {winner !== null && <Trophy size={22} />}{result}<span className="sr-only"> {scoreText}</span>
        </h2>
        <p>{winner !== null ? "먼저 3승을 거둬 경기가 끝났어요." : phase === "결정전" ? "각 팀장이 지명한 선수끼리 마지막 듀얼을 진행해요." : "듀얼이 끝나면 이긴 팀에 1승을 추가해 주세요."}</p>
        <div className="score-strip">
          <canvas ref={overlay.canvas} width={1600} height={200} role="img" aria-label={scoreText} />
          <div className="compact-score" role="img" aria-label={scoreText}>
            {names.map((team, side) => {
              const points = side === 0 ? left : right;
              return (
                <div key={team} data-side={side}>
                  <span translate="no">{team}</span>
                  <b>{points}</b>
                  <span className="win-marks" aria-hidden="true">
                    {[1, 2, 3].map(n => <i key={n} className={n <= points ? "won" : undefined} />)}
                  </span>
                </div>
              );
            })}
          </div>
          {overlay.status}
        </div>
        <div className="round-controls">
          {names.map((team, side) => (
            <button type="button" key={team} data-side={side} aria-label={`${team} 1승 추가`}
              onClick={() => update([...rounds, side])} disabled={winner !== null} className="action">
              <Plus size={19} /><span><span className="team-label" translate="no">{team} </span>1승 추가</span>
            </button>
          ))}
        </div>
        <ol className="round-list" aria-label="라운드별 승리 팀">
          {["1라운드", "2라운드", "3라운드", "4라운드", "결정전"].map((label, index) => (
            <li key={label} data-side={rounds[index]} aria-current={phase === label ? "step" : undefined}>
              <span>{label}</span><b>{names[rounds[index]] ?? (phase === label ? "기록 대기" : "–")}</b>
            </li>
          ))}
        </ol>
      </div>
      <div className="export-actions">
        <CopyButton text={`[드래프트 제로] ${scoreText} | ${result}`} label="점수 복사" />
        <button className="control" type="button" disabled={!overlay.ready} onClick={overlay.save}><Download size={17} />투명 점수판 저장</button>
        <Link className="action highlight" to={`/broadcast?match=${match.code}`} target="_blank" rel="noopener"><ExternalLink size={17} />송출 화면 열기</Link>
      </div>
      <p className="studio-note">{saveFailed ? "브라우저에서 저장을 허용해야 송출 화면에 점수가 반영돼요." : "직접 기록한 점수는 이 브라우저에만 저장돼요. 같은 브라우저에서 송출 화면을 열면 점수가 바로 반영돼요."}</p>
      {reset && <Modal title="점수를 초기화할까요?" close={() => setReset(false)}>
        <p>{match.left} 대 {match.right}의 라운드 기록이 지워지고 0:0으로 돌아가요.</p>
        <div className="dialog-actions">
          <button type="button" className="control" onClick={() => setReset(false)}>취소</button>
          <button type="button" className="action danger" onClick={() => { update([]); setReset(false); }}>점수 초기화</button>
        </div>
      </Modal>}
    </section>
  );
}

const resources = [
  { title: "대회 로고", file: "/draft-zero.png", name: "드래프트제로_로고.png", description: "투명 PNG · 1392 × 506", width: 1392, height: 506 },
  { title: "대회 포스터", file: "/draft-zero-poster.jpg", name: "드래프트제로_포스터.jpg", description: "JPG · 2048 × 2048", width: 2048, height: 2048 },
];

export function MediaKit({ match }: { match: Match }) {
  const waiting = useArtwork("waiting", match);
  return (
    <section aria-label="방송 자료" className="media-kit">
      <div className="tool-panel waiting">
        <div className="graphic-preview">
          <canvas ref={waiting.canvas} width={1920} height={1080} role="img" aria-label={`${match.left} 대 ${match.right} 방송 대기 화면`} />
          {waiting.status}
        </div>
        <div className="asset-info">
          <div><h2>대진별 방송 대기 화면</h2><p>PNG · 1920 × 1080</p></div>
          <button type="button" disabled={!waiting.ready} onClick={waiting.save} className="control" aria-label="방송 대기 화면 다운로드"><Download size={17} />다운로드</button>
        </div>
      </div>
      {resources.map(asset => (
        <div className="tool-panel static-asset" key={asset.file}>
          <a href={asset.file} target="_blank" rel="noreferrer" className="asset-preview"><img src={asset.file} width={asset.width} height={asset.height} loading="lazy" alt={`${asset.title} 원본 보기 (새 창)`} /></a>
          <div className="asset-info">
            <div><h2>{asset.title}</h2><p>{asset.description}</p></div>
            <a className="control" href={asset.file} aria-label={`${asset.title} 다운로드`} download={asset.name}><Download size={17} />다운로드</a>
          </div>
        </div>
      ))}
    </section>
  );
}

export function BroadcastScreen({ match }: { match: Match }) {
  const { log } = useMatchLog(match, "rounds");
  const frame = useArtwork("broadcast", match, log);
  const { left, right, phase } = scoreOf(log);
  useEffect(() => {
    document.title = `드래프트 제로 | ${match.left} vs ${match.right}`;
  }, [match.left, match.right]);
  return (
    <main className="broadcast-screen">
      <h1 className="sr-only">드래프트 제로 송출 화면</h1>
      <canvas ref={frame.canvas} role="img" width={1920} height={1080} aria-label={`${match.left} ${left} : ${right} ${match.right} ${phase}`} />
      {frame.status}
    </main>
  );
}
