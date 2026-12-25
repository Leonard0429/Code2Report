import {
  BookOpenText,
  FilePlus2,
  GitBranch,
  History,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import ActionLink from "../common/ActionLink";

const actions: {
  label: string;
  description: string;
  to: string;
  icon: LucideIcon;
}[] = [
  {
    label: "Connect repository",
    description: "Add a GitHub project",
    to: "/repositories",
    icon: GitBranch,
  },
  {
    label: "Analysis history",
    description: "Browse commit analyses",
    to: "/code-analysis",
    icon: History,
  },
  {
    label: "Generate report",
    description: "Create a technical report",
    to: "/reports?generate=1",
    icon: FilePlus2,
  },
  {
    label: "Browse documentation",
    description: "Review generated documents",
    to: "/documentation",
    icon: BookOpenText,
  },
];

export default function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading" className="mt-6">
      <div className="mb-3">
        <h2
          className="text-sm font-semibold text-foreground"
          id="quick-actions-heading"
        >
          Quick actions
        </h2>
        <p className="mt-1 text-xs text-subtle">
          Shortcuts to the main workspace sections
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(({ label, description, to, icon: Icon }) => (
          <ActionLink
            className="min-h-[72px] justify-start gap-3 rounded-xl px-4 py-3 text-left"
            key={label}
            to={to}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent">
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold">{label}</span>
              <span className="mt-1 block truncate text-[10px] font-normal text-muted">
                {description}
              </span>
            </span>
          </ActionLink>
        ))}
      </div>
    </section>
  );
}
