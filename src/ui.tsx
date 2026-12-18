import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Check, Copy, Search, X } from "lucide-react";
import { Link } from "react-router";
import { discord } from "./tournament";

export function Brand() {
  return (
    <Link to="/#intro" className="brand" aria-label="드래프트 제로 홈">
      <img src="/symbol.svg" width="41" height="34" alt="" />
      <span translate="no">DRAFT ZERO</span>
    </Link>
  );
}

export function DiscordLink() {
  return (
    <a className="discord-link" href={discord} target="_blank" rel="noopener noreferrer" aria-label="대회 디스코드 열기 (새 창)">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path fillRule="evenodd" d="M20.32 4.37A19.8 19.8 0 0 0 15.4 2.8l-.64 1.32a18.4 18.4 0 0 0-5.52 0l-.67-1.31a19.7 19.7 0 0 0-4.92 1.56C.54 9.02-.27 13.51.09 17.95A20.1 20.1 0 0 0 6.12 21l1.23-2.04a12 12 0 0 1-1.91-.93l.48-.38a14.2 14.2 0 0 0 12.16 0l.5.38a19 19 0 0 1-1.92.93L17.89 21a20 20 0 0 0 6.02-3.06c.42-5.14-.67-9.58-3.59-13.57ZM8.17 15.3a2.12 2.4 0 1 1 0-4.79 2.12 2.4 0 0 1 0 4.79Zm7.67 0a2.12 2.4 0 1 1 0-4.79 2.12 2.4 0 0 1 0 4.79Z" />
      </svg>
      디스코드 <ArrowUpRight size={16} />
    </a>
  );
}

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const node = useRef<HTMLDialogElement>(null);
  // Close while the dialog is still attached so the browser restores the opener's focus.
  useLayoutEffect(() => {
    const dialog = node.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog className="dialog" ref={node} aria-label={title} onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="dialog-content">
        <div className="dialog-bar">
          <h2>{title}</h2>
          <button type="button" aria-label="닫기" title="닫기" onClick={close}><X size={23} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function copyWithSelection(text: string) {
  const input = document.createElement("textarea");
  input.value = text;
  input.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";
  const previous = document.activeElement;
  document.body.appendChild(input);
  try {
    input.select();
    return document.execCommand("copy");
  } catch { return false; }
  finally {
    input.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
  }
}

export function CopyButton({ text, label = "복사", subject }: { text: string; label?: string; subject?: string }) {
  const [result, setResult] = useState<"done" | "manual" | null>(null);
  useEffect(() => { setResult(null); }, [text]);
  useEffect(() => {
    if (result !== "done") return;
    const timeout = window.setTimeout(() => setResult(null), 2000);
    return () => window.clearTimeout(timeout);
  }, [result]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("done");
    } catch {
      setResult(copyWithSelection(text) ? "done" : "manual");
    }
  }
  return (
    <>
      <button type="button" className="control copy-button" onClick={copy} aria-live="polite" data-copied={result === "done" || undefined}>
        {subject && <span className="sr-only">{subject} </span>}
        {result === "done" ? <><Check size={16} /> 복사 완료</> : <><Copy size={16} /> {label}</>}
      </button>
      {result === "manual" && (
        <Modal title="텍스트 복사" close={() => setResult(null)}>
          <label className="copy-manual">아래 내용을 선택해 복사해 주세요.
            <textarea readOnly name="manualCopy" autoComplete="off" onFocus={e => e.target.select()} value={text} rows={5} />
          </label>
        </Modal>
      )}
    </>
  );
}

export function SearchBox({ label, placeholder, name, value, change }: {
  label: string; placeholder?: string; name: string; value: string; change: (value: string) => void;
}) {
  const field = useRef<HTMLInputElement>(null);
  return (
    <div className="search-box">
      <Search size={17} aria-hidden="true" />
      <label><span className="sr-only">{label}</span>
        <input type="search" name={name} placeholder={placeholder ?? `${label}…`} spellCheck={false} autoComplete="off" value={value} ref={field} onChange={e => change(e.target.value)} />
      </label>
      {value && <button type="button" aria-label="검색어 지우기" title="검색어 지우기" onClick={() => { change(""); field.current?.focus(); }}><X size={18} /></button>}
    </div>
  );
}
