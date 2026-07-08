import type { RequestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_COPY: Record<RequestStatus, string> = {
  triaged: "Needs review",
  needs_info: "Need more info",
  approved: "Approved",
  rejected: "Rejected",
};

const STATUS_STYLES: Record<RequestStatus, string> = {
  triaged: "bg-sky-50 text-sky-700 ring-sky-200",
  needs_info: "bg-amber-50 text-amber-800 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-slate-100 text-slate-700 ring-slate-200",
};

export default function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        STATUS_STYLES[status],
      )}
    >
      {STATUS_COPY[status]}
    </span>
  );
}
