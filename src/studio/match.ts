import { useEffect, useState } from "react";
import { pairings } from "../tournament";

export const teams = pairings.flat();
export const lastChoice = "draft-zero:2026:v1:match";
export type Match = { code: string; left: string; right: string; custom: boolean };

export function getMatch(choice: string | null): Match {
  if (choice && /^\d+-\d+$/.test(choice)) {
    const [a, b] = choice.split("-").map(Number);
    if (teams[a] && teams[b] && a !== b) {
      return { code: choice, left: teams[a], right: teams[b], custom: true };
    }
  }
  const preset = pairings.findIndex((_, i) => String(i + 1) === choice);
  const index = preset === -1 ? 0 : preset;
  const [left, right] = pairings[index];
  return { code: String(index + 1), left, right, custom: false };
}

export function lastMatch() {
  try { return localStorage.getItem(lastChoice); } catch { return null; }
}

export const checks = [
  ["출전 순서 확인", "본선 시작 30분~1시간 전에 공개돼요."],
  ["덱과 금지 카드 확인", "싱글 덱과 신규 팩 금지 공지를 확인하세요."],
  ["게임 화면과 마이크 점검", "방송 미리보기에서 소리와 화면을 확인하세요."],
  ["치지직 저속 모드 설정", "채팅 간격은 최소 3~5초를 권장해요."],
  ["훈수 금지 공지 고정", "듀얼 중에는 팀원과 시청자 모두 조언 금지예요."],
  ["경기 방과 대기 순서 확인", "운영진이 만든 방에서 자기 차례에만 착석하세요."],
];

export function scoreOf(rounds: number[]) {
  const left = rounds.filter(side => side === 0).length;
  const right = rounds.length - left;
  const winner = left === 3 ? 0 : right === 3 ? 1 : null;
  const phase = winner !== null ? "경기 종료" : rounds.length === 4 ? "결정전" : `${rounds.length + 1}라운드`;
  return { left, right, winner, phase };
}

type LogType = "checks" | "rounds";

function readLog(key: string, type: LogType): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(saved)) return [];
    if (type === "checks") return [...new Set(saved.filter(n => Number.isInteger(n) && n >= 0 && n < checks.length))];
    const rounds: number[] = [];
    for (const side of saved) {
      if ((side !== 0 && side !== 1) || scoreOf(rounds).winner !== null) break;
      rounds.push(side);
    }
    return rounds;
  } catch { return []; }
}

// Each match has its own keyed control panel. Only local, non-identifying progress is stored.
export function useMatchLog(match: Match, type: LogType) {
  const key = `draft-zero:2026:v1:${type}:${match.left}:${match.right}`;
  const [log, setLog] = useState(() => readLog(key, type));
  const [saveFailed, setFailed] = useState(false);
  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === key || event.key === null) setLog(readLog(key, type));
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [key, type]);

  function update(next: number[]) {
    setLog(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch { setFailed(true); }
  }
  return { log, update, saveFailed };
}
