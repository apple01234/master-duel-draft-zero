import { Download } from "lucide-react";
import { calendarEvents as entries } from "./tournament";

function utcStamp(time: number) {
  return new Date(time).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function getCalendar(items: typeof entries) {
  const stamp = utcStamp(Date.now());
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Draft Zero//Tournament//KO", "CALSCALE:GREGORIAN",
    ...items.flatMap(({ id, name, startsAt }) => [
      "BEGIN:VEVENT", `UID:md-draft-zero-${id}-2026`, `DTSTAMP:${stamp}`,
      ...(startsAt === null ? ["DTSTART;VALUE=DATE:20261215", "DTEND;VALUE=DATE:20261218"] : [`DTSTART:${utcStamp(startsAt)}`]),
      `SUMMARY:마스터 듀얼 드래프트 제로 - ${name}`, "END:VEVENT",
    ]), "END:VCALENDAR", "",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.download = `드래프트제로_${items.length === 1 ? items[0].name.replaceAll(" ", "_") : "전체일정"}.ics`;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function CalendarOptions({ upcoming }: { upcoming?: string }) {
  return (
    <>
      <p>2026년 12월, 한국 시간 기준이에요. 내려받은 일정 파일(.ics)을 캘린더 앱에서 열거나 가져오세요.</p>
      <div className="calendar-items">
        {entries.map(event => (
          <button key={event.id} type="button" data-upcoming={event.id === upcoming || undefined} onClick={() => getCalendar([event])}>
            <b>{event.name}</b><span>{event.date}</span><Download size={17} /><span className="sr-only">일정 다운로드</span>
          </button>
        ))}
      </div>
      <button className="action highlight" type="button" onClick={() => getCalendar(entries)}><Download size={18} />전체 일정 다운로드</button>
    </>
  );
}
