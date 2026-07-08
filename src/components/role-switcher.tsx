"use client";

import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RoleSwitcherProps {
  activeRole: UserRole | null;
  onChangeRole: (role: UserRole) => void;
  onResetDemo: () => void;
}

const ROLES: Array<{
  role: UserRole;
  label: string;
  subtitle: string;
}> = [
  {
    role: "requester",
    label: "Requester",
    subtitle: "Jordan Lee - simple intake",
  },
  {
    role: "manager",
    label: "Manager",
    subtitle: "Avery Chen - queue review",
  },
];

export default function RoleSwitcher({
  activeRole,
  onChangeRole,
  onResetDemo,
}: RoleSwitcherProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white/85 p-3 shadow-sm backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
            Demo context
          </p>
          <h2 className="text-sm font-semibold text-slate-900">
            Switch perspectives without leaving the app
          </h2>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex h-9 items-center justify-center rounded-full border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          Reset demo
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ROLES.map((role) => {
          const selected = activeRole === role.role;

          return (
            <button
              key={role.role}
              type="button"
              onClick={() => onChangeRole(role.role)}
              className={cn(
                "rounded-2xl border px-4 py-3 text-left transition",
                selected
                  ? "border-slate-900 bg-slate-900 text-white shadow-lg shadow-slate-900/10"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">{role.label}</span>
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    selected ? "bg-emerald-400" : "bg-slate-300",
                  )}
                />
              </div>
              <p
                className={cn(
                  "mt-1 text-sm",
                  selected ? "text-slate-200" : "text-slate-500",
                )}
              >
                {role.subtitle}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
