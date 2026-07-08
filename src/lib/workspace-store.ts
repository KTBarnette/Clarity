import { useEffect, useSyncExternalStore } from "react";

import { createSeedWorkspace } from "@/lib/demo-data";
import { loadWorkspaceState, saveWorkspaceState } from "@/lib/storage";
import type { WorkspaceState } from "@/lib/types";

type Listener = () => void;

const listeners = new Set<Listener>();
let workspaceState: WorkspaceState = createSeedWorkspace();
let hasLoadedStoredState = false;

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

function loadStoredStateIfNeeded(): void {
  if (typeof window === "undefined" || hasLoadedStoredState) {
    return;
  }

  const stored = loadWorkspaceState();
  if (stored) {
    workspaceState = stored;
  }

  hasLoadedStoredState = true;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): WorkspaceState {
  return workspaceState;
}

function getServerSnapshot(): WorkspaceState {
  return workspaceState;
}

export function useWorkspaceState(): WorkspaceState {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const previousState = workspaceState;
    loadStoredStateIfNeeded();

    if (workspaceState !== previousState) {
      emitChange();
    }
  }, []);

  return snapshot;
}

export function updateWorkspaceState(
  updater: WorkspaceState | ((current: WorkspaceState) => WorkspaceState),
): void {
  const nextState =
    typeof updater === "function" ? updater(workspaceState) : updater;

  workspaceState = nextState;

  if (typeof window !== "undefined") {
    saveWorkspaceState(nextState);
  }

  emitChange();
}

