import type {
  BusinessRequest,
  ManagerAction,
  RequestDraft,
  RequestPriority,
  RequestStatus,
  TimelineEvent,
  TriageResult,
} from "@/lib/types";
import { truncateWords } from "@/lib/utils";

const REFERENCE_DEMO_DATE = new Date("2026-07-07T00:00:00.000Z");

const HIGH_PRIORITY_TERMS = [
  "urgent",
  "deadline",
  "blocked",
  "customer",
  "security",
  "compliance",
  "escalation",
  "incident",
  "outage",
  "breach",
  "critical",
  "asap",
];

const MEDIUM_PRIORITY_TERMS = [
  "budget",
  "vendor",
  "invoice",
  "hiring",
  "interview",
  "contract",
  "renewal",
  "procurement",
  "purchase",
  "onboarding",
  "headcount",
  "equipment",
  "access",
];

const LOW_PRIORITY_TERMS = [
  "admin",
  "nice to have",
  "nice-to-have",
  "cleanup",
  "polish",
  "documentation",
  "routine",
  "simple",
];

const OWNER_RULES: Array<{
  terms: string[];
  owner: string;
}> = [
  {
    terms: ["security", "compliance", "breach", "incident"],
    owner: "Security & Compliance",
  },
  {
    terms: ["hiring", "interview", "onboarding", "headcount", "people"],
    owner: "People Ops",
  },
  {
    terms: ["budget", "vendor", "invoice", "renewal", "contract", "procurement"],
    owner: "Finance & Procurement",
  },
  {
    terms: ["access", "laptop", "equipment", "device", "sso", "it"],
    owner: "IT Operations",
  },
  {
    terms: ["customer", "support", "client", "escalation", "launch"],
    owner: "Customer Operations",
  },
  {
    terms: ["marketing", "campaign", "content", "brand"],
    owner: "Marketing Ops",
  },
];

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function cleanTitle(title: string): string {
  return title
    .replace(/^(request to|please|need to|need|approve)\s+/i, "")
    .trim();
}

function parseDeadlineDays(deadline: string): number | null {
  if (!deadline.trim()) {
    return null;
  }

  const parsed = new Date(deadline);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const diffMs = parsed.getTime() - REFERENCE_DEMO_DATE.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function priorityFromSignals(blob: string, deadline: string): RequestPriority {
  const deadlineDays = parseDeadlineDays(deadline);

  if (
    includesAny(blob, HIGH_PRIORITY_TERMS) ||
    (deadlineDays !== null && deadlineDays <= 3)
  ) {
    return "High";
  }

  if (
    includesAny(blob, MEDIUM_PRIORITY_TERMS) ||
    (deadlineDays !== null && deadlineDays <= 10)
  ) {
    return "Medium";
  }

  if (includesAny(blob, LOW_PRIORITY_TERMS)) {
    return "Low";
  }

  return "Low";
}

function ownerFromSignals(blob: string, department: string): string {
  const matchedRule = OWNER_RULES.find((rule) => includesAny(blob, rule.terms));

  if (matchedRule) {
    return matchedRule.owner;
  }

  const normalizedDepartment = normalize(department);

  if (normalizedDepartment.includes("finance")) {
    return "Finance";
  }

  if (normalizedDepartment.includes("people") || normalizedDepartment.includes("hr")) {
    return "People Ops";
  }

  if (normalizedDepartment.includes("security")) {
    return "Security";
  }

  if (normalizedDepartment.includes("it")) {
    return "IT Operations";
  }

  return "Operations";
}

function buildSummary(
  priority: RequestPriority,
  title: string,
  department: string,
  impact: string,
): string {
  const titleSnippet = cleanTitle(title);
  const impactSnippet = truncateWords(impact || "the request details", 11);

  if (priority === "High") {
    return `${department} needs an urgent path for ${titleSnippet}. The main concern is ${impactSnippet}.`;
  }

  if (priority === "Medium") {
    return `${department} is requesting approval for ${titleSnippet}. The main impact is ${impactSnippet}.`;
  }

  return `${department} has a straightforward request for ${titleSnippet}.`;
}

function buildRiskNote(priority: RequestPriority, blob: string, title: string): string {
  if (includesAny(blob, ["security", "compliance", "breach"])) {
    return "Touches security or compliance and should not move forward without explicit sign-off.";
  }

  if (includesAny(blob, ["customer", "blocked", "incident", "outage"])) {
    return "This could affect customer-facing work if it waits another review cycle.";
  }

  if (priority === "High") {
    return `Time-sensitive request: ${cleanTitle(title)} should be reviewed in the current queue.`;
  }

  if (priority === "Medium") {
    return "Worth confirming budget, scope, and owner before approving.";
  }

  return "Low operational risk and easy to route through the normal queue.";
}

function buildRecommendedAction(
  priority: RequestPriority,
  owner: string,
): string {
  if (priority === "High") {
    return `Escalate today and assign to ${owner}.`;
  }

  if (priority === "Medium") {
    return `Review with ${owner} and confirm the budget or implementation details.`;
  }

  return `Approve in the normal queue once the details look complete.`;
}

export function triageRequest(draft: RequestDraft): TriageResult {
  const blob = normalize(
    [draft.title, draft.department, draft.description, draft.impact, draft.deadline]
      .filter(Boolean)
      .join(" "),
  );
  const priority = priorityFromSignals(blob, draft.deadline);
  const suggestedOwner = ownerFromSignals(blob, draft.department);

  return {
    summary: buildSummary(priority, draft.title, draft.department, draft.impact),
    priority,
    suggestedOwner,
    riskNote: buildRiskNote(priority, blob, draft.title),
    recommendedAction: buildRecommendedAction(priority, suggestedOwner),
  };
}

function createId(prefix: string): string {
  const randomId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  return `${prefix}-${randomId}`;
}

export function defaultRequesterNextStep(request: BusinessRequest): string {
  switch (request.status) {
    case "approved":
      return "Approved. The owner is taking it from here and will confirm timing if anything changes.";
    case "rejected":
      return "Closed. If the scope changes, resubmit with the updated details.";
    case "needs_info":
      return request.managerNote
        ? request.managerNote
        : "Add the missing detail so the manager can keep this moving.";
    case "triaged":
    default:
      return "Waiting for manager review. No action needed right now.";
  }
}

export function createRequestFromDraft(
  draft: RequestDraft,
  requesterName: string,
): BusinessRequest {
  const triage = triageRequest(draft);
  const createdAt = new Date().toISOString();

  return {
    id: createId("req"),
    ...draft,
    requesterName,
    requesterRole: "requester",
    status: "triaged",
    triage,
    timeline: createSubmittedTimeline(draft, requesterName, createdAt, triage),
    createdAt,
    updatedAt: createdAt,
  };
}

export function managerActionCopy(action: ManagerAction): {
  status: RequestStatus;
  title: string;
  detail: string;
} {
  switch (action) {
    case "approve":
      return {
        status: "approved",
        title: "Approved",
        detail: "Approved by the manager and routed forward.",
      };
    case "reject":
      return {
        status: "rejected",
        title: "Rejected",
        detail: "Rejected in the queue with a note for the requester.",
      };
    case "request_more_info":
    default:
      return {
        status: "needs_info",
        title: "More info requested",
        detail: "The manager asked for one more detail before a decision.",
      };
  }
}

export function buildActionNote(
  action: ManagerAction,
  request: BusinessRequest,
  customNote?: string,
): string {
  const note = customNote?.trim();

  if (note) {
    return note;
  }

  if (action === "approve") {
    return `Approved for ${request.triage.suggestedOwner}.`;
  }

  if (action === "reject") {
    return "Not the right timing for this cycle. Please revisit with a narrower scope.";
  }

  return "Please confirm the final owner, budget, and deadline so we can continue.";
}

export function createSubmittedTimeline(
  request: RequestDraft,
  requesterName: string,
  submittedAt: string,
  triage: TriageResult,
): TimelineEvent[] {
  return [
    {
      id: `${requesterName.toLowerCase().replace(/\s+/g, "-")}-submitted-${submittedAt}`,
      type: "submitted",
      title: `Submitted by ${requesterName}`,
      detail: `${request.department} submitted "${request.title}".`,
      at: submittedAt,
      actor: requesterName,
    },
    {
      id: `${requesterName.toLowerCase().replace(/\s+/g, "-")}-triaged-${submittedAt}`,
      type: "triaged",
      title: `AI triage: ${triage.priority}`,
      detail: triage.summary,
      at: submittedAt,
      actor: "ClarityOps AI",
    },
  ];
}

export function applyManagerAction(
  request: BusinessRequest,
  action: ManagerAction,
  managerName: string,
  note?: string,
): BusinessRequest {
  const timestamp = new Date().toISOString();
  const actionCopy = managerActionCopy(action);
  const message = buildActionNote(action, request, note);

  return {
    ...request,
    status: actionCopy.status,
    updatedAt: timestamp,
    managerNote: message,
    lastActionBy: managerName,
    timeline: [
      ...request.timeline,
      {
        id: `${request.id}-${action}-${timestamp}`,
        type: actionCopy.status,
        title: actionCopy.title,
        detail: message,
        at: timestamp,
        actor: managerName,
      },
    ],
  };
}
