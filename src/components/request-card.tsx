"use client";

import type { BusinessRequest } from "@/lib/types";
import { cn, formatDateTimeCompact, truncateWords } from "@/lib/utils";
import PriorityBadge from "@/components/priority-badge";
import StatusBadge from "@/components/status-badge";
import { defaultRequesterNextStep } from "@/lib/triage";

interface RequestCardProps {
  request: BusinessRequest;
  variant: "requester" | "manager";
  selected?: boolean;
  onClick?: () => void;
}

export default function RequestCard({
  request,
  variant,
  selected = false,
  onClick,
}: RequestCardProps) {
  const content = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            {variant === "manager" ? (
              <PriorityBadge priority={request.triage.priority} />
            ) : null}
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-950">
              {request.title}
            </h3>
            <p className="mt-1 text-sm text-slate-500">{request.department}</p>
          </div>
        </div>
        <div className="text-right text-xs text-slate-400">
          <p>{variant === "manager" ? request.requesterName : "Your request"}</p>
          <p className="mt-1 font-medium uppercase tracking-wide">
            {formatDateTimeCompact(request.updatedAt)}
          </p>
        </div>
      </div>

      {variant === "manager" ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm leading-6 text-slate-600">
            {truncateWords(request.triage.summary, 22)}
          </p>
          <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 px-3 py-2">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Suggested owner
              </span>
              <span className="mt-1 block font-medium text-slate-800">
                {request.triage.suggestedOwner}
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 px-3 py-2">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Recommended action
              </span>
              <span className="mt-1 block font-medium text-slate-800">
                {truncateWords(request.triage.recommendedAction, 11)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="text-sm leading-6 text-slate-600">
            {defaultRequesterNextStep(request)}
          </p>
          <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 px-3 py-2">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Next step
              </span>
              <span className="mt-1 block font-medium text-slate-800">
                {request.status === "triaged"
                  ? "Wait for manager review"
                  : request.status === "needs_info"
                    ? "Add the requested detail"
                    : request.status === "approved"
                      ? "Watch for owner follow-up"
                      : "No further action"}
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 px-3 py-2">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Updated
              </span>
              <span className="mt-1 block font-medium text-slate-800">
                {formatDateTimeCompact(request.updatedAt)}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const baseClasses =
    "rounded-3xl border bg-white/90 p-5 shadow-sm transition";
  const stateClasses = selected
    ? "border-slate-900 ring-1 ring-slate-900/10 shadow-lg shadow-slate-900/5"
    : "border-slate-200 hover:border-slate-300 hover:shadow-md";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        className={cn(
          baseClasses,
          stateClasses,
          "w-full text-left",
        )}
      >
        {content}
      </button>
    );
  }

  return <article className={cn(baseClasses, stateClasses)}>{content}</article>;
}
