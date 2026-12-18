import { useEffect, useRef, useState } from "react";
import { Link, Outlet, ScrollRestoration, useLocation } from "react-router";
import { ArrowUp, Download, Menu, X } from "lucide-react";
import { Brand, DiscordLink } from "./ui";
import { content } from "./content";

const nav = [
  { to: "/#intro", id: "intro", label: "대회 소개" },
  { to: "/#schedule", id: "schedule", label: "대회 일정" },
  { to: "/#matches", id: "matches", label: "대진표" },
  { to: "/#players", id: "players", label: "참가자" },
  { to: "/#rules", id: "rules", label: "대회 규정" },
  { to: "/streamer", id: "streamer", label: "스트리머 도구" },
];

function Header() {
  const { pathname, hash } = useLocation();
  const [menu, setMenu] = useState(false);
  const [current, setCurrent] = useState("intro");
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenu(false);
    const studio = pathname === "/streamer";
    document.title = studio ? `스트리머 도구 | ${content.title}` : `${content.title} | 대회 안내`;
    if (studio) return;
    const anchors = nav.slice(0, -1).map(item => document.getElementById(item.id)).reverse();
    function update() {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
      const active = anchors.find(section => section && section.getBoundingClientRect().top <= 145);
      setCurrent(bottom ? "rules" : active?.id ?? "intro");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname, hash]);

  useEffect(() => {
    if (!menu) return;
    header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus({ preventScroll: true });
    function outside(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) setMenu(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") { setMenu(false); toggle.current?.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);

  const active = pathname === "/streamer" ? "streamer" : current;
  return (
    <header className="navbar" ref={header} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
    }}>
      <div className="navbar-inner">
        <Brand />
        <nav className={`top-links${menu ? " visible" : ""}`} id="navigation" aria-label="주요 메뉴">
          {nav.map(item => (
            <Link to={item.to} aria-current={item.id === active ? "location" : undefined} key={item.id} onClick={() => setMenu(false)}>{item.label}</Link>
          ))}
        </nav>
        <div className="nav-actions">
          <DiscordLink />
          <button ref={toggle} type="button" className="menu-toggle" onClick={() => setMenu(!menu)}
            aria-controls="navigation" aria-expanded={menu} aria-label={menu ? "메뉴 닫기" : "메뉴 열기"}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const { pathname, search } = useLocation();
  return (
    <div className="site">
      <a className="skip" href="#content">본문 바로가기</a>
      <Header />
      <Outlet />
      <footer className="site-footer">
        <div className="shell">
          <Brand />
          <a className="link-button" href="/draft-zero-poster.jpg" download="마스터듀얼_드래프트제로_포스터.jpg"><Download size={16} />대회 포스터</a>
          <DiscordLink />
          <Link to={{ pathname, search, hash: "#content" }} className="control" aria-label="맨 위로" title="맨 위로"><ArrowUp size={19} /></Link>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
