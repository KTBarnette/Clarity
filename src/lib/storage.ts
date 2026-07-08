import type { WorkspaceState } from "@/lib/types";

const STORAGE_KEY = "clarityops.workspace.v1";

interface PersistedWorkspace {
  version: 1;
  state: WorkspaceState;
}

function isWorkspaceState(value: unknown): value is WorkspaceState {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as WorkspaceState;

  return (
    "activeRole" in candidate &&
    "requests" in candidate &&
    Array.isArray(candidate.requests) &&
    "managerFilters" in candidate &&
    "selectedRequestId" in candidate
  );
}

export function loadWorkspaceState(): WorkspaceState | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as PersistedWorkspace;

    if (parsed.version !== 1 || !isWorkspaceState(parsed.state)) {
      return null;
    }

    return parsed.state;
  } catch {
    return null;
  }
}

export function saveWorkspaceState(state: WorkspaceState): void {
  if (typeof window === "undefined") {
    return;
  }

  const payload: PersistedWorkspace = {
    version: 1,
    state,
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
