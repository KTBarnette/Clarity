import type {
  BusinessRequest,
  ManagerFilters,
  RequestDraft,
  TimelineEvent,
  WorkspaceState,
} from "@/lib/types";
import {
  createSubmittedTimeline,
  triageRequest,
} from "@/lib/triage";

const REQUESTER_NAME = "Jordan Lee";

const DEFAULT_MANAGER_FILTERS: ManagerFilters = {
  status: "triaged",
  priority: "all",
};

function makeEvent(
  id: string,
  type: TimelineEvent["type"],
  title: string,
  detail: string,
  at: string,
  actor: string,
): TimelineEvent {
  return {
    id,
    type,
    title,
    detail,
    at,
    actor,
  };
}

function buildRequest(
  id: string,
  draft: RequestDraft,
  submittedAt: string,
  status: BusinessRequest["status"],
  managerNote?: string,
  actionAt?: string,
): BusinessRequest {
  const triage = triageRequest(draft);
  const timeline = createSubmittedTimeline(draft, REQUESTER_NAME, submittedAt, triage);

  if (status !== "triaged") {
    const actionTitle =
      status === "approved"
        ? "Approved"
        : status === "rejected"
          ? "Rejected"
          : "More info requested";

    timeline.push(
      makeEvent(
        `${id}-${status}`,
        status,
        actionTitle,
        managerNote ||
          (status === "approved"
            ? "Approved by Avery Chen."
            : status === "rejected"
              ? "Closed for now."
              : "Please share the missing context."),
        actionAt || submittedAt,
        "Avery Chen",
      ),
    );
  }

  return {
    id,
    ...draft,
    requesterName: REQUESTER_NAME,
    requesterRole: "requester",
    status,
    triage,
    timeline,
    createdAt: submittedAt,
    updatedAt: actionAt || submittedAt,
    managerNote,
    lastActionBy: status === "triaged" ? undefined : "Avery Chen",
  };
}

const seededRequests: BusinessRequest[] = [
  buildRequest(
    "req-001",
    {
      title: "Extend Zendesk and add two support seats",
      department: "Customer Support",
      description:
        "Support volume has climbed after the launch, and the team is hitting limits on the current seat count. The renewal is moving quickly, and we need a clean sign-off path before the vendor locks pricing.",
      impact: "$18k annual renewal with two additional seats",
      deadline: "2026-07-09",
    },
    "2026-07-02T09:10:00.000Z",
    "triaged",
  ),
  buildRequest(
    "req-002",
    {
      title: "Approve seven MacBook Pro refreshes for design onboarding",
      department: "Design Ops",
      description:
        "We have a group of new hires starting next week, and the current laptops are beyond warranty. This is mostly a timing and budget confirmation so onboarding does not stall on day one.",
      impact: "Seven laptops and accessory kits for the Q3 onboarding wave",
      deadline: "2026-07-11",
    },
    "2026-07-03T13:25:00.000Z",
    "needs_info",
    "Please confirm the budget owner before we purchase the hardware.",
    "2026-07-04T11:15:00.000Z",
  ),
  buildRequest(
    "req-003",
    {
      title: "Fast-track partner security review for sandbox access",
      department: "Partnerships",
      description:
        "An enterprise prospect is waiting on sandbox access, but security review is still in progress. The deal team needs a very clear answer on whether we can move this through with controls.",
      impact: "Customer onboarding is blocked until permissions are approved",
      deadline: "2026-07-08",
    },
    "2026-07-04T08:40:00.000Z",
    "triaged",
  ),
  buildRequest(
    "req-004",
    {
      title: "Renew Miro and move the spend into Q3 planning",
      department: "Product",
      description:
        "The design and product squads are aligned on keeping Miro for another quarter. This is mainly a budget routing request so finance can book the renewal cleanly.",
      impact: "$12k vendor renewal with steady team usage",
      deadline: "2026-07-18",
    },
    "2026-07-01T15:45:00.000Z",
    "approved",
    "Approved after Finance confirmed the renewal fits the quarterly plan.",
    "2026-07-05T10:00:00.000Z",
  ),
];

export function createSeedWorkspace(): WorkspaceState {
  return {
    activeRole: null,
    requests: seededRequests.map((request) => ({
      ...request,
      triage: { ...request.triage },
      timeline: request.timeline.map((event) => ({ ...event })),
    })),
    managerFilters: { ...DEFAULT_MANAGER_FILTERS },
    selectedRequestId: "req-001",
  };
}

export { REQUESTER_NAME, DEFAULT_MANAGER_FILTERS };
