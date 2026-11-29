import { EventRow } from "@/components/content/event-row";
import { formatShortDate, startOfGameWeek } from "@/lib/dates";
import { formatTyrianDate } from "@/lib/tyrian-calendar";
import type { EventSummary } from "@/server/types";

/** L'agenda en semaines : `/evenements`, et l'onglet de l'activité Discord. */
export function EventWeeks({ events }: { events: EventSummary[] }) {
  const weeks = groupByWeek(events);
  return (
    <div className="flex flex-col gap-10">
      {weeks.map((week) => (
        <section key={week.key} aria-labelledby={`semaine-${week.key}`}>
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2
              id={`semaine-${week.key}`}
              className="panel-title"
            >
              Semaine du {formatTyrianDate(week.start, { year: false })}
            </h2>
            <p className="text-[16px] text-ink-muted">
              {formatShortDate(week.start)} – {formatShortDate(week.end)}
            </p>
          </div>
          <div className="mb-5 h-px bg-rule" />
          <ul>
            {week.events.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Les lignes se regroupent sous un intertitre : « Semaine du 21 Zéphyr ». */
function groupByWeek(events: EventSummary[]) {
  const weeks = new Map<string, { key: string; start: Date; end: Date; events: EventSummary[] }>();

  for (const event of events) {
    const start = startOfGameWeek(new Date(event.startsAt));
    const key = start.toISOString().slice(0, 10);
    const existing = weeks.get(key);
    if (existing) {
      existing.events.push(event);
    } else {
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 6);
      weeks.set(key, { key, start, end, events: [event] });
    }
  }

  return [...weeks.values()].sort((a, b) => a.start.getTime() - b.start.getTime());
}
