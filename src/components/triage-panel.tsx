"use client";

import { useState } from "react";

import PriorityBadge from "@/components/priority-badge";
import StatusBadge from "@/components/status-badge";
import type { BusinessRequest, ManagerAction } from "@/lib/types";
import { cn, formatDate, truncateWords } from "@/lib/utils";

interface TriagePanelProps {
  request: BusinessRequest;
  onAction: (action: ManagerAction, note?: string) => void;
}

const ACTIONS: Array<{
  action: ManagerAction;
  label: string;
  tone: string;
}> = [
  {
    action: "approve",
    label: "Approve",
    tone:
      "bg-emerald-600 text-white hover:bg-emerald-500 focus:ring-emerald-200",
  },
  {
    action: "request_more_info",
    label: "Request more info",
    tone:
      "bg-amber-500 text-white hover:bg-amber-400 focus:ring-amber-200",
  },
  {
    action: "reject",
    label: "Reject",
    tone: "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-200",
  },
];

export default function TriagePanel({ request, onAction }: TriagePanelProps) {
  const [note, setNote] = useState("");

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
            AI triage
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">
            {request.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {request.department} - {request.requesterName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={request.status} />
          <PriorityBadge priority={request.triage.priority} />
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Original request
        </p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
          {request.description}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Amount or impact
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              {request.impact}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Deadline
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-950">
              {formatDate(request.deadline)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Summary
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {request.triage.summary}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Risk note
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {request.triage.riskNote}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Suggested owner
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-950">
                {request.triage.suggestedOwner}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Deadline
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-950">
                {formatDate(request.deadline)}
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Recommended next action
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {request.triage.recommendedAction}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-4">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">
            Optional note for the requester
          </span>
          <textarea
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="A short note helps the requester understand what changed."
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
          />
        </label>

        {request.managerNote ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Latest manager note
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              {truncateWords(request.managerNote, 24)}
            </p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {ACTIONS.map((item) => (
            <button
              key={item.action}
              type="button"
              onClick={() => onAction(item.action, note)}
              className={cn(
                "inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-semibold transition focus:outline-none focus:ring-4",
                item.tone,
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
