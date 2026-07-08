import type { RequestPriority } from "@/lib/types";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES: Record<RequestPriority, string> = {
  Low: "bg-sky-50 text-sky-700 ring-sky-200",
  Medium: "bg-amber-50 text-amber-800 ring-amber-200",
  High: "bg-rose-50 text-rose-700 ring-rose-200",
};

export default function PriorityBadge({
  priority,
}: {
  priority: RequestPriority;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        PRIORITY_STYLES[priority],
      )}
    >
      {priority}
    </span>
  );
}
