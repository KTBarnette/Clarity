export type UserRole = "requester" | "manager";

export type RequestStatus = "triaged" | "needs_info" | "approved" | "rejected";

export type RequestPriority = "Low" | "Medium" | "High";

export type ManagerAction = "approve" | "reject" | "request_more_info";

export interface RequestDraft {
  title: string;
  department: string;
  description: string;
  impact: string;
  deadline: string;
}

export interface TriageResult {
  summary: string;
  priority: RequestPriority;
  suggestedOwner: string;
  riskNote: string;
  recommendedAction: string;
}

export type TimelineEventType =
  | "submitted"
  | "triaged"
  | "approved"
  | "rejected"
  | "needs_info"
  | "note";

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  detail: string;
  at: string;
  actor: string;
}

export interface BusinessRequest extends RequestDraft {
  id: string;
  requesterName: string;
  requesterRole: UserRole;
  status: RequestStatus;
  triage: TriageResult;
  timeline: TimelineEvent[];
  createdAt: string;
  updatedAt: string;
  managerNote?: string;
  lastActionBy?: string;
}

export interface ManagerFilters {
  status: RequestStatus | "all";
  priority: RequestPriority | "all";
}

export interface WorkspaceState {
  activeRole: UserRole | null;
  requests: BusinessRequest[];
  managerFilters: ManagerFilters;
  selectedRequestId: string | null;
}
