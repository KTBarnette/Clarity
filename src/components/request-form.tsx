"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import type { RequestDraft } from "@/lib/types";

interface RequestFormProps {
  onSubmitRequest: (draft: RequestDraft) => void;
}

const DEPARTMENT_OPTIONS = [
  "Operations",
  "Finance",
  "People Ops",
  "Customer Support",
  "Product",
  "Design Ops",
  "Partnerships",
  "IT Operations",
  "Security",
  "Marketing",
];

const EMPTY_DRAFT: RequestDraft = {
  title: "",
  department: "",
  description: "",
  impact: "",
  deadline: "",
};

export default function RequestForm({ onSubmitRequest }: RequestFormProps) {
  const [draft, setDraft] = useState<RequestDraft>(EMPTY_DRAFT);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function updateField(
    field: keyof RequestDraft,
    value: string,
  ): void {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    onSubmitRequest(draft);
    setDraft(EMPTY_DRAFT);
    setIsSubmitted(true);

    window.setTimeout(() => {
      setIsSubmitted(false);
    }, 1800);
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
            New request
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">
            Start with the messy version
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Write the request the way it came in. ClarityOps will turn it into a
            clean record, add an AI-style triage, and route it into the right
            queue.
          </p>
        </div>
        <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Helpful prompt</p>
          <p className="mt-1">Budget, timing, risk, and who should own it.</p>
        </div>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Request title</span>
            <input
              required
              value={draft.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="e.g. Extend the vendor contract before pricing changes"
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Department</span>
            <input
              list="clarityops-departments"
              required
              value={draft.department}
              onChange={(event) => updateField("department", event.target.value)}
              placeholder="Operations, Finance, Customer Support..."
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
            />
            <datalist id="clarityops-departments">
              {DEPARTMENT_OPTIONS.map((department) => (
                <option key={department} value={department} />
              ))}
            </datalist>
          </label>
        </div>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Description</span>
          <textarea
            required
            rows={5}
            value={draft.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="What is happening, why now, and what makes this tricky?"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
          />
        </label>

        <div className="grid gap-4 lg:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">
              Amount or impact
            </span>
            <input
              required
              value={draft.impact}
              onChange={(event) => updateField("impact", event.target.value)}
              placeholder="e.g. $18k annual spend or 2 weeks of blocked work"
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
            />
            <p className="text-xs text-slate-500">
              Budget, headcount, customer impact, or any constraint that matters.
            </p>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Deadline</span>
            <input
              required
              type="date"
              value={draft.deadline}
              onChange={(event) => updateField("deadline", event.target.value)}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
            />
            <p className="text-xs text-slate-500">
              The triage engine uses timing as one of the signals.
            </p>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">
            Everything stays local to this browser. No account needed.
          </p>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Create request
          </button>
        </div>

        {isSubmitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Request added. The triage summary is already in the queue.
          </div>
        ) : null}
      </form>
    </section>
  );
}
