"use client";

import type { ReactNode } from "react";

import EmptyState from "@/components/empty-state";
import RequestCard from "@/components/request-card";
import RequestForm from "@/components/request-form";
import RoleSwitcher from "@/components/role-switcher";
import StatusBadge from "@/components/status-badge";
import TriagePanel from "@/components/triage-panel";
import Timeline from "@/components/timeline";
import { REQUESTER_NAME, createSeedWorkspace } from "@/lib/demo-data";
import {
  applyManagerAction,
  createRequestFromDraft,
} from "@/lib/triage";
import {
  updateWorkspaceState,
  useWorkspaceState,
} from "@/lib/workspace-store";
import type {
  BusinessRequest,
  ManagerAction,
  ManagerFilters,
  RequestDraft,
  UserRole,
} from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

const MANAGER_NAME = "Avery Chen";

const STATUS_FILTER_OPTIONS: Array<{
  value: ManagerFilters["status"];
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  { value: "triaged", label: "Needs review" },
  { value: "needs_info", label: "Needs info" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const PRIORITY_FILTER_OPTIONS: Array<{
  value: ManagerFilters["priority"];
  label: string;
}> = [
  { value: "all", label: "All priorities" },
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
  { value: "Low", label: "Low" },
];

function sortNewestFirst(requests: BusinessRequest[]): BusinessRequest[] {
  return [...requests].sort(
    (left, right) =>
      new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

function filterManagerRequests(
  requests: BusinessRequest[],
  filters: ManagerFilters,
): BusinessRequest[] {
  return sortNewestFirst(
    requests.filter((request) => {
      const statusMatches =
        filters.status === "all" || request.status === filters.status;
      const priorityMatches =
        filters.priority === "all" ||
        request.triage.priority === filters.priority;

      return statusMatches && priorityMatches;
    }),
  );
}

function countRequests(
  requests: BusinessRequest[],
  predicate: (request: BusinessRequest) => boolean,
): number {
  return requests.reduce(
    (total, request) => total + Number(predicate(request)),
    0,
  );
}

function StatCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string | number;
  detail: string;
  accent: string;
}) {
  return (
    <article className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm">
      <div className={cn("h-1.5 w-12 rounded-full", accent)} />
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
    </article>
  );
}

function HeroPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-white/75 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 shadow-sm">
      {children}
    </span>
  );
}

function LandingRoleCard({
  title,
  description,
  bullets,
  onSelect,
  tone,
}: {
  title: string;
  description: string;
  bullets: string[];
  onSelect: () => void;
  tone: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group rounded-3xl border border-slate-200 bg-white/90 p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg"
    >
      <div className={cn("h-1.5 w-16 rounded-full", tone)} />
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-950">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500 transition group-hover:bg-slate-900 group-hover:text-white">
          Demo
        </span>
      </div>

      <ul className="mt-4 space-y-2 text-sm text-slate-600">
        {bullets.map((bullet) => (
          <li key={bullet} className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-slate-400" />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-950">
        Continue
        <span className="transition group-hover:translate-x-1">-&gt;</span>
      </div>
    </button>
  );
}

export default function ClarityOpsApp() {
  const workspace = useWorkspaceState();

  const activeRole = workspace.activeRole;
  const allRequests = sortNewestFirst(workspace.requests);
  const requesterRequests = allRequests.filter(
    (request) => request.requesterName === REQUESTER_NAME,
  );
  const managerVisibleRequests = filterManagerRequests(
    allRequests,
    workspace.managerFilters,
  );
  const selectedManagerRequest =
    managerVisibleRequests.find(
      (request) => request.id === workspace.selectedRequestId,
    ) ?? managerVisibleRequests[0] ?? null;

  function resetDemo(): void {
    updateWorkspaceState((current) => ({
      ...createSeedWorkspace(),
      activeRole: current.activeRole,
    }));
  }

  function updateRole(role: UserRole): void {
    updateWorkspaceState((current) => ({
      ...current,
      activeRole: role,
    }));
  }

  function handleRequestSubmit(draft: RequestDraft): void {
    const newRequest = createRequestFromDraft(draft, REQUESTER_NAME);

    updateWorkspaceState((current) => ({
      ...current,
      activeRole: current.activeRole ?? "requester",
      requests: [newRequest, ...current.requests],
      selectedRequestId: newRequest.id,
    }));
  }

  function handleManagerFilterChange<K extends keyof ManagerFilters>(
    key: K,
    value: ManagerFilters[K],
  ): void {
    updateWorkspaceState((current) => ({
      ...current,
      managerFilters: {
        ...current.managerFilters,
        [key]: value,
      },
    }));
  }

  function handleManagerAction(
    requestId: string,
    action: ManagerAction,
    note?: string,
  ): void {
    updateWorkspaceState((current) => ({
      ...current,
      requests: current.requests.map((request) =>
        request.id === requestId
          ? applyManagerAction(request, action, MANAGER_NAME, note)
          : request,
      ),
    }));
  }

  if (activeRole === null) {
    return renderLanding();
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-[2rem] border border-white/50 bg-white/60 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <HeroPill>ClarityOps</HeroPill>
                <HeroPill>Internal approvals</HeroPill>
                <HeroPill>Demo data only</HeroPill>
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  {activeRole === "requester"
                    ? "Simple request tracking for people who just want a clear next step."
                    : "Decision-focused triage for managers who need the signal fast."}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                  {activeRole === "requester"
                    ? "Submit the messy version once. ClarityOps turns it into a clean approval record, generates a stubbed AI triage, and keeps the status easy to understand."
                    : "The queue is automatically triaged as requests come in. Review the summary, inspect the timeline, and take action without wading through extra noise."}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end lg:text-right">
            <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                  Local storage sync
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  No real auth
                </span>
              </div>
              <RoleSwitcher
                activeRole={activeRole}
                onChangeRole={updateRole}
                onResetDemo={resetDemo}
              />
            </div>
          </div>
        </header>

        {activeRole === "requester"
          ? renderRequesterDashboard()
          : renderManagerDashboard()}
      </div>
    </main>
  );

  function renderLanding() {
    const totalRequests = workspace.requests.length;

    return (
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid min-h-[calc(100vh-3rem)] w-full max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-8">
            <div className="flex flex-wrap items-center gap-2">
              <HeroPill>ClarityOps</HeroPill>
              <HeroPill>Internal requests</HeroPill>
              <HeroPill>Stubbed AI triage</HeroPill>
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
                Turn messy internal asks into a calm approval workflow.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                ClarityOps is a polished MVP for routing business requests. It
                gives requesters a reassuring next step and gives managers a
                triaged queue with AI-style summaries, priority, and suggested
                owners.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                label="Seeded requests"
                value={totalRequests}
                detail="Four realistic examples ready to demo."
                accent="bg-sky-500"
              />
              <StatCard
                label="Workflow"
                value="2 roles"
                detail="Requester and manager views stay separate."
                accent="bg-indigo-500"
              />
              <StatCard
                label="AI tools"
                value="Stubbed"
                detail="Deterministic triage. No API key required."
                accent="bg-emerald-500"
              />
            </div>
          </section>

          <section className="space-y-5 rounded-[2rem] border border-slate-200 bg-white/90 p-5 shadow-[0_24px_90px_rgba(15,23,42,0.12)]">
            <div className="rounded-[1.5rem] bg-slate-950 p-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                Choose a perspective
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                Start as the requester or the manager.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                No login ceremony, no backend, no waiting. This is a fast
                product demo with enough realism to feel useful.
              </p>
            </div>

            <div className="grid gap-4">
              <LandingRoleCard
                title="Requester"
                description="Submit a messy internal ask, then see a simple status and a clear next step."
                bullets={[
                  "Create a request in under a minute.",
                  "View only your own submissions.",
                  "Stay out of manager-only complexity.",
                ]}
                tone="bg-sky-500"
                onSelect={() => updateRole("requester")}
              />
              <LandingRoleCard
                title="Manager"
                description="Review a triaged queue with AI-style context and make quick decisions."
                bullets={[
                  "Scan summary, risk, and suggested owner.",
                  "Filter by status and priority.",
                  "Approve, reject, or request more info.",
                ]}
                tone="bg-emerald-500"
                onSelect={() => updateRole("manager")}
              />
            </div>
          </section>
        </div>
      </main>
    );
  }

  function renderRequesterDashboard() {
    const waitingCount = countRequests(
      requesterRequests,
      (request) => request.status === "triaged",
    );
    const needsInfoCount = countRequests(
      requesterRequests,
      (request) => request.status === "needs_info",
    );
    const approvedCount = countRequests(
      requesterRequests,
      (request) => request.status === "approved",
    );

    return (
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Waiting for review"
            value={waitingCount}
            detail="Requests that are in the manager queue."
            accent="bg-sky-500"
          />
          <StatCard
            label="Needs your input"
            value={needsInfoCount}
            detail="Requests that came back with a question."
            accent="bg-amber-500"
          />
          <StatCard
            label="Approved"
            value={approvedCount}
            detail="Requests that already cleared review."
            accent="bg-emerald-500"
          />
          <StatCard
            label="Total submitted"
            value={requesterRequests.length}
            detail="Everything you've sent through ClarityOps."
            accent="bg-indigo-500"
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,360px)]">
          <div className="space-y-6">
            <RequestForm onSubmitRequest={handleRequestSubmit} />

            <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Your requests
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-950">
                    Clear status, no manager jargon
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    You only see your own submissions here. Every card shows the
                    current status and the next step in plain language.
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                  <p className="font-semibold text-slate-900">Demo persona</p>
                  <p className="mt-1">Requester: {REQUESTER_NAME}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                {requesterRequests.length > 0 ? (
                  requesterRequests.map((request) => (
                    <RequestCard
                      key={request.id}
                      request={request}
                      variant="requester"
                    />
                  ))
                ) : (
                  <EmptyState
                    title="No requests yet"
                    description="Create your first request above and ClarityOps will generate a triaged record immediately."
                  />
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                What happens next
              </p>
              <div className="mt-4 space-y-4">
                {[
                  {
                    title: "Submit once",
                    detail:
                      "Your request is converted into a cleaner approval record and triaged instantly.",
                  },
                  {
                    title: "Manager reviews",
                    detail:
                      "The manager sees the summary, priority, suggested owner, and timeline.",
                  },
                  {
                    title: "You get a next step",
                    detail:
                      "When the manager acts, the status and requester guidance update automatically.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="text-sm font-semibold text-slate-950">
                      {item.title}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                Status guide
              </p>
              <div className="mt-4 space-y-3">
                <div className="flex items-start justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Needs review
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Waiting in the manager queue.
                    </p>
                  </div>
                  <StatusBadge status="triaged" />
                </div>
                <div className="flex items-start justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Needs more info
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      The manager needs one more detail.
                    </p>
                  </div>
                  <StatusBadge status="needs_info" />
                </div>
                <div className="flex items-start justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Approved
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      The request has moved forward.
                    </p>
                  </div>
                  <StatusBadge status="approved" />
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    );
  }

  function renderManagerDashboard() {
    const highPriorityCount = countRequests(
      allRequests,
      (request) => request.triage.priority === "High",
    );
    const triagedCount = countRequests(
      allRequests,
      (request) => request.status === "triaged",
    );
    const needsInfoCount = countRequests(
      allRequests,
      (request) => request.status === "needs_info",
    );
    const closedCount = countRequests(
      allRequests,
      (request) => request.status === "approved" || request.status === "rejected",
    );

    return (
      <div className="space-y-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Needs review"
            value={triagedCount}
            detail="Requests waiting in the queue."
            accent="bg-sky-500"
          />
          <StatCard
            label="High priority"
            value={highPriorityCount}
            detail="Requests with urgent or sensitive signals."
            accent="bg-rose-500"
          />
          <StatCard
            label="Needs info"
            value={needsInfoCount}
            detail="Requests that need a quick clarification."
            accent="bg-amber-500"
          />
          <StatCard
            label="Closed"
            value={closedCount}
            detail="Approved or rejected decisions already made."
            accent="bg-emerald-500"
          />
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]">
          <div className="space-y-4">
            <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Queue filters
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-950">
                    Keep the queue decision-focused
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateWorkspaceState((current) => ({
                      ...current,
                      managerFilters: {
                        status: "all",
                        priority: "all",
                      },
                    }))
                  }
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                >
                  Clear
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Status
                  </span>
                  <select
                    value={workspace.managerFilters.status}
                    onChange={(event) =>
                      handleManagerFilterChange(
                        "status",
                        event.target.value as ManagerFilters["status"],
                      )
                    }
                    className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
                  >
                    {STATUS_FILTER_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Priority
                  </span>
                  <select
                    value={workspace.managerFilters.priority}
                    onChange={(event) =>
                      handleManagerFilterChange(
                        "priority",
                        event.target.value as ManagerFilters["priority"],
                      )
                    }
                    className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
                  >
                    {PRIORITY_FILTER_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Use status to work the queue and priority to surface the items
                that need attention first.
              </p>
            </section>

            <div className="space-y-4">
              {managerVisibleRequests.length > 0 ? (
                managerVisibleRequests.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    variant="manager"
                    selected={request.id === selectedManagerRequest?.id}
                    onClick={() =>
                      updateWorkspaceState((current) => ({
                        ...current,
                        selectedRequestId: request.id,
                      }))
                    }
                  />
                ))
              ) : (
                <EmptyState
                  title="No matching requests"
                  description="Try relaxing the filters or reset the demo to repopulate the queue."
                  actionLabel="Show all requests"
                  onAction={() =>
                    updateWorkspaceState((current) => ({
                      ...current,
                      managerFilters: {
                        status: "all",
                        priority: "all",
                      },
                    }))
                  }
                />
              )}
            </div>
          </div>

          <div className="space-y-6">
            {selectedManagerRequest ? (
              <>
                <TriagePanel
                  key={selectedManagerRequest.id}
                  request={selectedManagerRequest}
                  onAction={(action, note) =>
                    handleManagerAction(selectedManagerRequest.id, action, note)
                  }
                />
                <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                        Activity timeline
                      </p>
                      <h2 className="mt-2 text-xl font-semibold text-slate-950">
                        Small, readable history for every request
                      </h2>
                    </div>
                    <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                      <p className="font-semibold text-slate-900">Updated</p>
                      <p className="mt-1">{formatDateTime(selectedManagerRequest.updatedAt)}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Timeline events={selectedManagerRequest.timeline} />
                  </div>
                </section>
              </>
            ) : (
              <EmptyState
                title="Pick a request"
                description="Select a request on the left to review the triage summary and timeline."
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
