import type { TimelineEvent } from "@/lib/types";
import { cn, formatDateTimeCompact } from "@/lib/utils";

const EVENT_STYLES: Record<TimelineEvent["type"], string> = {
  submitted: "bg-sky-500",
  triaged: "bg-indigo-500",
  approved: "bg-emerald-500",
  rejected: "bg-slate-500",
  needs_info: "bg-amber-500",
  note: "bg-slate-400",
};

export default function Timeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        No activity yet.
      </div>
    );
  }

  return (
    <ol className="space-y-4">
      {events.map((event, index) => (
        <li key={event.id} className="relative pl-5">
          {index < events.length - 1 ? (
            <span className="absolute left-2 top-5 h-full w-px bg-slate-200" />
          ) : null}
          <span
            className={cn(
              "absolute left-0 top-1.5 h-4 w-4 rounded-full ring-4 ring-white",
              EVENT_STYLES[event.type],
            )}
          />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">{event.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {event.detail}
              </p>
            </div>
            <time className="shrink-0 text-xs font-medium uppercase tracking-wide text-slate-400">
              {formatDateTimeCompact(event.at)}
            </time>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-400">
            {event.actor}
          </p>
        </li>
      ))}
    </ol>
  );
}
